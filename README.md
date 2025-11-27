# AUROUS-GTOKEN-Platform (Chainlink-based Decentralized Gold Platform)



**Aurous** is a decentralized finance (DeFi) demonstration project built on the Ethereum Sepolia Testnet. It showcases how to leverage **Chainlink Oracles** and **Proof of Reserve (PoR)** technology to issue tokens pegged to real-world assets (RWA).

This project features a dual-token ecosystem:

1. **G-TOKEN (Aurous Gold):** An asset token pegged to the value of gold (minted via PoR check).
2. **AUROUS:** The governance and staking token of the platform.

------



## ✨ Key Features



- **Real-time Reserve Monitoring**: The dashboard integrates Chainlink Data Feeds to display the value of off-chain assets (simulated as gold reserves via ETH/USD feed) in real-time.
- **Secure Minting**: A **"Circuit Breaker"** mechanism in the smart contract ensures that the total supply of G-TOKEN never exceeds the total value of the reserves reported by the oracle.
  - *Logic*: If `Current Supply + Mint Amount > Oracle Reserve Amount`, the transaction will revert.
- **Mint & Redeem (Burn)**:
  - **Mint**: Users can mint G-TOKEN when reserves are sufficient.
  - **Redeem**: Users can burn G-TOKEN to redeem value (simulating the return of gold), reducing the total supply.
- **Governance Staking**: Users can stake **AUROUS** tokens to participate in governance (simulated) and withdraw their staked assets at any time.
- **Modern UI**: A "Dark Gold" themed interface displaying on-chain balances, token supply, and oracle data.

------



## 🛠️ Tech Stack



- **Frontend**: React.js, Ethers.js (v5), CSS3
- **Backend (Smart Contracts)**: Solidity (v0.8.20), Hardhat, OpenZeppelin Contracts
- **Oracle**: Chainlink Data Feeds (AggregatorV3Interface)
- **Network**: Ethereum Sepolia Testnet

------



## 📂 Project Structure



Plaintext

```
AUROUS-GTOKEN-Platform/
├── backend/                # Smart contracts & deployment scripts
│   ├── contracts/          # Solidity contracts (Custodian, G_TOKEN, AUROUS, Staking)
│   ├── scripts/            # Deployment script (deploy.js)
│   ├── artifacts/          # Compiled ABIs (Generated after compilation)
│   └── hardhat.config.js   # Hardhat configuration
└── frontend/               # React frontend application
    ├── src/
    │   ├── abis/           # Contract ABI files (Must be synced from backend)
    │   ├── App.js          # Main application logic
    │   └── index.css       # Styling
    └── package.json
```

------



## 🚀 Deployment Guide



Follow these steps to run the project locally from scratch.



### Prerequisites



- [Node.js](https://nodejs.org/) (v18.20.8)
- [MetaMask](https://metamask.io/) browser extension (connected to Sepolia Testnet)
- Some **Sepolia ETH** (Testnet tokens) for gas fees.



### Step 1: Backend Setup & Deployment



1. **Install dependencies**:

   ```bash
cd backend
   npm install
   ```
   
2. **Configure Environment Variables**: Create a `.env` file in the `backend` directory. **Important**: Ensure your Private Key starts with `0x`.

   ```
SEPOLIA_RPC_URL="https://sepolia.infura.io/v3/YOUR_INFURA_API_KEY"
   PRIVATE_KEY="0xYOUR_WALLET_PRIVATE_KEY"
   ```
   
3. **Compile Contracts**:

   ```bash
npx hardhat compile
   ```
   
4. **Deploy to Sepolia**:

   ```bash
npx hardhat run scripts/deploy.js --network sepolia
   ```
   
5. **Save Contract Addresses**: After successful deployment, the terminal will output the following addresses. **Save them for Step 3**:

   - `G_TOKEN_ADDRESS`
   - `AUROUS_ADDRESS`
   - `STAKING_ADDRESS`
   - `CUSTODIAN_ADDRESS`



### Step 2: Sync ABIs



Before running the frontend, you **must** copy the compiled ABI files from the backend to the frontend.

1. Go to `backend/artifacts/contracts/`.
2. Copy the `.json` file from inside each contract's folder (e.g., inside `G_TOKEN.sol/` copy `G_TOKEN.json`).
3. Paste/Overwrite them into `frontend/src/abis/`.
   - `frontend/src/abis/G_TOKEN.json`
   - `frontend/src/abis/AUROUS.json`
   - `frontend/src/abis/Custodian.json`
   - `frontend/src/abis/Staking.json`



### Step 3: Frontend Setup



1. **Install dependencies**:

   ```bash
cd ../frontend
   npm install
   ```
   
2. **Update Contract Addresses**: Open `frontend/src/App.js`. Replace the address constants at the top with the **new addresses** obtained in Step 1:

   ```javascript
// frontend/src/App.js
   const G_TOKEN_ADDRESS = "0x...";   // Paste your new address here
   const AUROUS_ADDRESS = "0x...";
   const CUSTODIAN_ADDRESS = "0x...";
   const STAKING_ADDRESS = "0x...";
   ```
   
3. **Run the App**:

   ```bash
npm run start
   ```
   
4. **Access the DApp**: The browser will automatically open `http://localhost:3000`. Connect your MetaMask wallet (ensure you are on Sepolia) to interact.

------



## 💡 Usage



1. **Connect Wallet**: Click the "Connect Wallet" button.
2. **Dashboard**: Monitor the "Gold Reserve" and "G-TOKEN Supply".
3. **Gold Operations**:
   - **Mint**: Enter an amount and click "Mint". (Fails if Supply > Reserves).
   - **Redeem**: Enter an amount and click "Redeem" to burn tokens and simulate retrieving gold.
4. **Governance**:
   - **Stake**: Enter an amount of AUROUS to stake.
   - **Withdraw**: Enter an amount to withdraw your staked AUROUS back to your wallet.

------



## 📝 Notes



- **Oracle Data**: This project uses the **ETH/USD** price feed on the Sepolia Testnet to simulate changes in Gold Reserves. This allows for a dynamic demonstration of the "Circuit Breaker" functionality, as real gold reserve data on testnets is often static.
- **Token Allocation**: AUROUS tokens are fully minted to the deployer upon deployment. G-TOKENs can only be minted through the DApp logic.