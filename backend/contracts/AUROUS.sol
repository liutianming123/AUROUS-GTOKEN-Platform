// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title AUROUS
 * @dev The platform's ERC20 governance and utility tokens
 */
contract AUROUS is ERC20 {
    constructor() ERC20("Aurous Governance", "AUROUS") {
        // Mint some tokens for deployers for testing
        _mint(msg.sender, 1000000 * (10**decimals()));
    }
}