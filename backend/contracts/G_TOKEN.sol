// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title G_TOKEN
 * @dev ERC20 tokens represent a 1:1 peg to gold.
 * The mint right is held by the Custodian Contract.
 */
contract G_TOKEN is ERC20, Ownable {
    constructor() ERC20("Aurous Gold", "G-TOKEN") Ownable(msg.sender) {}

    /**
     * @dev Forge a new G-TOKEN. Can only be invoked by the Owner (Custodian Contract)
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    /**
     * @dev Destroy the G-TOKEN to redeem the gold
     */
    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
    }
}