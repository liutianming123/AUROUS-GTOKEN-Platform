// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title Staking
 * @dev Allows users to stake AUROUS tokens
 */
contract Staking {
    IERC20 public aurousToken; // AUROUS 代币合约

    mapping(address => uint256) public stakedBalance;

    constructor(address _aurousTokenAddress) {
        aurousToken = IERC20(_aurousTokenAddress);
    }

    /**
     * @dev Stake AUROUS tokens
     */
    function stake(uint256 amount) public {
        require(amount > 0, "Amount must be > 0");
        bool success = aurousToken.transferFrom(msg.sender, address(this), amount);
        require(success, "Transfer failed");
        
        stakedBalance[msg.sender] += amount;
    }

    /**
     * @dev Withdraw AUROUS tokens
     */
    function withdraw(uint256 amount) public {
        require(amount > 0, "Amount must be > 0");
        require(stakedBalance[msg.sender] >= amount, "Insufficient staked balance");

        stakedBalance[msg.sender] -= amount;
        aurousToken.transfer(msg.sender, amount);
    }
}