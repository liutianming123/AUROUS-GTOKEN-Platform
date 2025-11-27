// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Import Chainlink Oracle Interface
import "@chainlink/contracts/src/v0.8/interfaces/AggregatorV3Interface.sol";
import "./G_TOKEN.sol";

/**
 * @title Custodian
 * @dev This contract manages the casting of G_TOKEN and integrates Chainlink PoR circuit breakers
 */
contract Custodian {
    // Chainlink Proof-of-Reserves (PoR) Oracle
    AggregatorV3Interface public proofOfReserveFeed;
    
    // G_TOKEN Token contract
    G_TOKEN public gToken;

    /**
     * @dev Constructor
     * @param _gTokenAddress Deployed G_TOKEN contract address
     * @param _porAddress Chainlink Address of the Proof-of-Reserves Oracle
     */
    constructor(address _gTokenAddress, address _porAddress) {
        gToken = G_TOKEN(_gTokenAddress);
        proofOfReserveFeed = AggregatorV3Interface(_porAddress);
    }

    /**
     * @dev A new G-TOKEN has been forged and integrated with a "circuit breaker"
     */
    function mint(uint256 amount) public {
        // 1. [PoR] Obtain current gold reserves from Chainlink oracles
        (, int256 reserve,,,) = proofOfReserveFeed.latestRoundData();
        
        // 2. Get the number of decimal places of the oracle
        uint8 oracleDecimals = proofOfReserveFeed.decimals();
        
        // 3. Convert the reserves to 18 decimal places (in accordance with the ERC20 standard).
        uint256 currentReserve;
        
        if (oracleDecimals == 8) {
            // Price oracles for ETH/USD and similar currencies use 8 decimal places, which need to be multiplied by 10^10 to convert to 18 decimal places
            currentReserve = uint256(reserve) * (10 ** 10);
        } else if (oracleDecimals == 18) {
            currentReserve = uint256(reserve);
        } else {
            uint256 decimalDiff = 18 - uint256(oracleDecimals);
            currentReserve = uint256(reserve) * (10 ** decimalDiff);
        }

        // 4. Get the current total supply of G_TOKEN
        uint256 tokenSupply = gToken.totalSupply();

        // 5. [Circuit Breaker] Check: Will (current supply + casting quantity) exceed (gold reserves)
        require(
            tokenSupply + amount <= currentReserve,
            "Aurous: Circuit Breaker! Mint amount exceeds gold reserves."
        );

        // 6. Safety Minting G_TOKEN
        gToken.mint(msg.sender, amount);
    }

    /**
     * @dev Withdraw G-TOKEN
     */
    function redeem(uint256 amount) public {
        gToken.burn(amount);
    }
}