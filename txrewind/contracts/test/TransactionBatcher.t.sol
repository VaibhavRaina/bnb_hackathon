// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/TransactionBatcher.sol";

contract MockERC20 {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    string public name = "Mock Token";
    string public symbol = "MOCK";
    uint8 public decimals = 18;
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        
        return true;
    }
}

contract MockDEX {
    MockERC20 public token;
    
    constructor(address _token) {
        token = MockERC20(_token);
    }
    
    function swap(uint256 amountIn) external returns (uint256) {
        require(token.transferFrom(msg.sender, address(this), amountIn), "Transfer failed");
        return amountIn * 2;
    }
}

contract TransactionBatcherTest is Test {
    TransactionBatcher public batcher;
    MockERC20 public token;
    MockDEX public dex;
    
    address public user = address(0x1);
    address public recipient = address(0x2);
    
    function setUp() public {
        batcher = new TransactionBatcher();
        token = new MockERC20();
        dex = new MockDEX(address(token));
        
        token.mint(user, 1000 ether);
        vm.deal(user, 100 ether);
    }
    
    function testExecuteSingleCall() public {
        vm.startPrank(user);
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](1);
        calls[0] = TransactionBatcher.Call({
            target: recipient,
            value: 1 ether,
            data: ""
        });
        
        uint256 recipientBalanceBefore = recipient.balance;
        
        batcher.executeBatch{value: 1 ether}(calls);
        
        assertEq(recipient.balance, recipientBalanceBefore + 1 ether);
        
        vm.stopPrank();
    }
    
    function testExecuteMultipleCalls() public {
        vm.startPrank(user);
        
        address recipient2 = address(0x3);
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](2);
        calls[0] = TransactionBatcher.Call({
            target: recipient,
            value: 1 ether,
            data: ""
        });
        calls[1] = TransactionBatcher.Call({
            target: recipient2,
            value: 2 ether,
            data: ""
        });
        
        uint256 recipient1BalanceBefore = recipient.balance;
        uint256 recipient2BalanceBefore = recipient2.balance;
        
        batcher.executeBatch{value: 3 ether}(calls);
        
        assertEq(recipient.balance, recipient1BalanceBefore + 1 ether);
        assertEq(recipient2.balance, recipient2BalanceBefore + 2 ether);
        
        vm.stopPrank();
    }
    
    function testExecuteBatchRefundsExcess() public {
        vm.startPrank(user);
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](1);
        calls[0] = TransactionBatcher.Call({
            target: recipient,
            value: 1 ether,
            data: ""
        });
        
        uint256 userBalanceBefore = user.balance;
        
        batcher.executeBatch{value: 2 ether}(calls);
        
        assertEq(user.balance, userBalanceBefore - 1 ether);
        
        vm.stopPrank();
    }
    
    function testExecuteBatchRevertsOnInsufficientValue() public {
        vm.startPrank(user);
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](1);
        calls[0] = TransactionBatcher.Call({
            target: recipient,
            value: 2 ether,
            data: ""
        });
        
        vm.expectRevert(TransactionBatcher.InsufficientValue.selector);
        batcher.executeBatch{value: 1 ether}(calls);
        
        vm.stopPrank();
    }
    
    function testExecuteBatchRevertsOnFailedCall() public {
        vm.startPrank(user);
        
        MockERC20 invalidToken = new MockERC20();
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](1);
        calls[0] = TransactionBatcher.Call({
            target: address(invalidToken),
            value: 0,
            data: abi.encodeWithSignature("transferFrom(address,address,uint256)", user, recipient, 1000 ether)
        });
        
        vm.expectRevert();
        batcher.executeBatch(calls);
        
        vm.stopPrank();
    }
    
    function testApproveAndSwap() public {
        vm.startPrank(user);
        
        uint256 swapAmount = 100 ether;
        
        token.approve(address(batcher), swapAmount);
        
        bytes memory swapData = abi.encodeWithSignature("swap(uint256)", swapAmount);
        
        batcher.approveAndSwap(
            address(token),
            address(dex),
            swapAmount,
            address(dex),
            swapData
        );
        
        assertEq(token.balanceOf(user), 900 ether);
        assertEq(token.balanceOf(address(dex)), swapAmount);
        
        vm.stopPrank();
    }
    
    function testBatchEmitsEvent() public {
        vm.startPrank(user);
        
        TransactionBatcher.Call[] memory calls = new TransactionBatcher.Call[](1);
        calls[0] = TransactionBatcher.Call({
            target: recipient,
            value: 1 ether,
            data: ""
        });
        
        vm.expectEmit(true, false, false, true);
        emit TransactionBatcher.BatchExecuted(user, 1);
        
        batcher.executeBatch{value: 1 ether}(calls);
        
        vm.stopPrank();
    }
    
    function testReceiveEther() public {
        uint256 amount = 5 ether;
        
        (bool success, ) = address(batcher).call{value: amount}("");
        
        assertTrue(success);
        assertEq(address(batcher).balance, amount);
    }
}
