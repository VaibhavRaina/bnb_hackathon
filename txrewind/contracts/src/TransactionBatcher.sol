// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract TransactionBatcher {
    event BatchExecuted(address indexed user, uint256 transactionCount);
    event TransactionFailed(uint256 index, bytes reason);

    error BatchExecutionFailed(uint256 failedIndex);
    error InsufficientValue();

    struct Call {
        address target;
        uint256 value;
        bytes data;
    }

    function executeBatch(Call[] calldata calls) external payable {
        uint256 totalValue = 0;
        
        for (uint256 i = 0; i < calls.length; i++) {
            totalValue += calls[i].value;
        }

        if (msg.value < totalValue) {
            revert InsufficientValue();
        }

        for (uint256 i = 0; i < calls.length; i++) {
            (bool success, bytes memory result) = calls[i].target.call{value: calls[i].value}(calls[i].data);
            
            if (!success) {
                emit TransactionFailed(i, result);
                revert BatchExecutionFailed(i);
            }
        }

        emit BatchExecuted(msg.sender, calls.length);

        uint256 refund = msg.value - totalValue;
        if (refund > 0) {
            (bool sent, ) = msg.sender.call{value: refund}("");
            require(sent, "Refund failed");
        }
    }

    function approveAndSwap(
        address token,
        address spender,
        uint256 approveAmount,
        address swapTarget,
        bytes calldata swapData
    ) external {
        IERC20(token).transferFrom(msg.sender, address(this), approveAmount);
        
        IERC20(token).approve(spender, approveAmount);

        (bool success, bytes memory result) = swapTarget.call(swapData);
        require(success, string(result));
    }

    receive() external payable {}
}
