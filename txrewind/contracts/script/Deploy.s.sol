// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/TransactionBatcher.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        vm.startBroadcast(deployerPrivateKey);
        
        TransactionBatcher batcher = new TransactionBatcher();
        
        console.log("TransactionBatcher deployed at:", address(batcher));
        
        vm.stopBroadcast();
    }
}
