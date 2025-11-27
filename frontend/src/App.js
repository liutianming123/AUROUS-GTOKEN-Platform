import { useState, useEffect } from "react";
import { ethers } from "ethers";

// Get ABIs
import G_TOKEN_ABI from "./abis/G_TOKEN.json";
import AUROUS_ABI from "./abis/AUROUS.json";
import CUSTODIAN_ABI from "./abis/Custodian.json";
import STAKING_ABI from "./abis/Staking.json";

// Please change it to your own contract address
const G_TOKEN_ADDRESS = "0xf0EB14894D5f60C8fb4A224729b2Fa417205CFA2";
const AUROUS_ADDRESS = "0x4A75C5554cF897991d56A7Eff5410F72a991730D";
const CUSTODIAN_ADDRESS = "0xFDDACf2bCFA53155F4Ba6e625E5c92dE19df93d7";
const STAKING_ADDRESS = "0x3beef7c05eac3e2A0c34fc529d8f4b6409bCD59F";

function App() {
  // Ethers.js status
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState(null);

  // Contract Examples
  const [gToken, setGToken] = useState(null);
  const [aurous, setAurous] = useState(null);
  const [custodian, setCustodian] = useState(null);
  const [staking, setStaking] = useState(null);

  // Dashboard data
  const [gTokenBalance, setGTokenBalance] = useState("0");
  const [aurousBalance, setAurousBalance] = useState("0");
  const [stakedBalance, setStakedBalance] = useState("0");
  const [gTokenSupply, setGTokenSupply] = useState("0");
  const [goldReserve, setGoldReserve] = useState("0");

  // Input box status
  const [mintAmount, setMintAmount] = useState("");
  const [stakeAmount, setStakeAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [redeemAmount, setRedeemAmount] = useState("");

  // Connect wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        console.log("Connecting wallet...");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        setProvider(provider);
        
        const accounts = await provider.send("eth_requestAccounts", []);
        const account = accounts[0];
        setAccount(account);
        console.log("Wallet connected:", account);
        
        const signer = provider.getSigner();
        setSigner(signer);
        loadBlockchainData(provider, signer, account);

      } catch (err) {
        console.error("Wallet connection failed:", err);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  // Loading blockchain data
  const loadBlockchainData = async (provider, signer, account) => {
    console.log("--- Starting to load blockchain data ---");
    try {
      // Check if the address and ABIs exist
      if (!G_TOKEN_ADDRESS || !G_TOKEN_ABI.abi) throw new Error("Missing G_TOKEN_ADDRESS or G_TOKEN_ABI");
      if (!AUROUS_ADDRESS || !AUROUS_ABI.abi) throw new Error("Missing AUROUS_ADDRESS or AUROUS_ABI");
      if (!CUSTODIAN_ADDRESS || !CUSTODIAN_ABI.abi) throw new Error("Missing CUSTODIAN_ADDRESS or CUSTODIAN_ABI");
      if (!STAKING_ADDRESS || !STAKING_ABI.abi) throw new Error("Missing STAKING_ADDRESS or STAKING_ABI");

      // Loading the contract
      const gTokenContract = new ethers.Contract(G_TOKEN_ADDRESS, G_TOKEN_ABI.abi, signer);
      setGToken(gTokenContract);
      
      const aurousContract = new ethers.Contract(AUROUS_ADDRESS, AUROUS_ABI.abi, signer);
      setAurous(aurousContract);

      const custodianContract = new ethers.Contract(CUSTODIAN_ADDRESS, CUSTODIAN_ABI.abi, signer);
      setCustodian(custodianContract);

      const stakingContract = new ethers.Contract(STAKING_ADDRESS, STAKING_ABI.abi, signer);
      setStaking(stakingContract);

      // Load dashboard data
      const porFeed = await custodianContract.proofOfReserveFeed();
      const porAggregator = new ethers.Contract(porFeed, [
        "function latestRoundData() view returns (uint80,int256,uint256,uint256,uint80)",
        "function decimals() view returns (uint8)"
      ], provider);
      
      const roundData = await porAggregator.latestRoundData();
      const reserve = roundData[1];
      const decimals = await porAggregator.decimals();

      let reserveFormatted;
      if (decimals === 8) {
        reserveFormatted = ethers.utils.formatUnits(reserve, 8);
      } else {
        reserveFormatted = ethers.utils.formatEther(reserve);
      }
      setGoldReserve(reserveFormatted);

      const supply = await gTokenContract.totalSupply();
      setGTokenSupply(ethers.utils.formatEther(supply));

      const gBalance = await gTokenContract.balanceOf(account);
      setGTokenBalance(ethers.utils.formatEther(gBalance));

      const aBalance = await aurousContract.balanceOf(account);
      setAurousBalance(ethers.utils.formatEther(aBalance));

      const sBalance = await stakingContract.stakedBalance(account);
      setStakedBalance(ethers.utils.formatEther(sBalance));

      console.log("--- Blockchain data loaded successfully! ---");

    } catch (err) {
      console.error("CRITICAL ERROR in loadBlockchainData:", err);
    }
  };

  // Core function: Mint
  const handleMint = async () => {
    if (!custodian || !mintAmount) return alert("Please enter the quantity");

    try {
      const amount = ethers.utils.parseEther(mintAmount);
      const tx = await custodian.connect(signer).mint(amount);
      await tx.wait();

      alert("Casting successful!");
      setMintAmount("");
      loadBlockchainData(provider, signer, account);
    } catch (error) {
      console.error(error);
      if (error.message.includes("Circuit Breaker")) {
        alert("Casting failure: Insufficient gold reserves! Circuit breaker triggered.");
      } else {
        alert("Casting failed. Please check the console.");
      }
    }
  };

  // Core function: Stake
  const handleStake = async () => {
    if (!staking || !aurous || !stakeAmount) return alert("Please enter the quantity");

    try {
      const amount = ethers.utils.parseEther(stakeAmount);
      
      console.log("Approving AUROUS...");
      const approveTx = await aurous.connect(signer).approve(staking.address, amount);
      await approveTx.wait();
      
      console.log("Staking...");
      const stakeTx = await staking.connect(signer).stake(amount);
      await stakeTx.wait();

      alert("Stake successfully!");
      setStakeAmount("");
      loadBlockchainData(provider, signer, account);
    } catch (error) {
      console.error(error);
      alert("Staking failed. Please check the console.");
    }
  };

  // Core function: Withdraw
  const handleWithdraw = async () => {
    if (!staking || !withdrawAmount) return alert("Please enter the quantity");

    try {
      const amount = ethers.utils.parseEther(withdrawAmount);
      
      console.log("Withdrawing...");
      const tx = await staking.connect(signer).withdraw(amount);
      await tx.wait();

      alert("Withdraw successfully!");
      setWithdrawAmount("");
      loadBlockchainData(provider, signer, account);
    } catch (error) {
      console.error(error);
      alert("Withdraw failed. Please check the console.");
    }
  };

  // Core function: Redeem
  const handleRedeem = async () => {
    if (!gToken || !redeemAmount) return alert("Enter the quantity");

    try {
      const amount = ethers.utils.parseEther(redeemAmount);
      
      console.log("Burning G-TOKEN...");
      const tx = await gToken.connect(signer).burn(amount);
      await tx.wait();

      alert("Redemption successful! The gold has been returned.");
      setRedeemAmount("");
      loadBlockchainData(provider, signer, account);
    } catch (error) {
      console.error(error);
      alert("Redemption failed. Please check the console.");
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to Aurous Gold Platform</h1>
        {account ? (
          <div>
            <p>Connected: {account.substring(0, 6)}...{account.substring(38)}</p>
          </div>
        ) : (
          <button onClick={connectWallet}>Connect wallet</button>
        )}
      </header>

      {account && (
        <div className="container">
          
          {/* Dashboard */}
          <div className="card">
            <h2>Dashboard (PoR Real-time data)</h2>
            <p><strong>Simulated Gold Reserves (Based on ETH Price):</strong> {parseFloat(goldReserve).toFixed(2)}</p>
            <p><strong>G-TOKEN Current Capacity:</strong> {parseFloat(gTokenSupply).toFixed(2)}</p>
            <hr/>
            <p>My G-TOKEN: {parseFloat(gTokenBalance).toFixed(2)}</p>
            <p>My AUROUS: {parseFloat(aurousBalance).toFixed(2)}</p>
            <p>My staking AUROUS: {parseFloat(stakedBalance).toFixed(2)}</p>
          </div>

          {/* Mint & Redeem*/}
          <div className="card">
            <h2>G-Token (Mint & Redeem)</h2>
            <p>Use ETH to simulate reserves to mint G-TOKEN, or burn tokens to redeem their value.</p>
            
            {/* Mint */}
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ margin: "5px 0", fontSize: "0.9rem", color: "#94a3b8" }}>Mint:</p>
              <input
                type="text"
                placeholder="Enter the minting quantity"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
              />
              <button onClick={handleMint}>Mint</button>
              <p style={{fontSize: "0.8rem", color: "#64748b", marginTop: "5px"}}>
                (Protected by circuit breakers: Total Amount &le; Reserve Amount)
              </p>
            </div>

            <hr style={{ borderColor: "#334155", margin: "1.5rem 0" }} />

            {/* Redeem */}
            <div>
              <p style={{ margin: "5px 0", fontSize: "0.9rem", color: "#94a3b8" }}>Redeem:</p>
              <input
                type="text"
                placeholder="Enter the redemption quantity"
                value={redeemAmount}
                onChange={(e) => setRedeemAmount(e.target.value)}
              />
              <button 
                onClick={handleRedeem}
                style={{ background: "linear-gradient(135deg, #f59e0b, #b45309)" }} // 深橙色按钮
              >
                Redeem
              </button>
            </div>
          </div>

          {/* AUROUS (Stake & Withdraw) */}
          <div className="card">
            <h2>AUROUS (Stake & Withdraw)</h2>
            <p>Stake AUROUS to participate in governance, or withdraw your assets at any time.</p>
            
            {/* Stake */}
            <div style={{ marginBottom: "1.5rem" }}>
              <p style={{ margin: "5px 0", fontSize: "0.9rem", color: "#94a3b8" }}>Stake AUROUS:</p>
              <input
                type="text"
                placeholder="Enter the amount of staking"
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
              />
              <button onClick={handleStake}>Stake</button>
            </div>

            <hr style={{ borderColor: "#334155", margin: "1.5rem 0" }} />

            {/* Withdraw */}
            <div>
              <p style={{ margin: "5px 0", fontSize: "0.9rem", color: "#94a3b8" }}>Withdraw AUROUS:</p>
              <input
                type="text"
                placeholder="Enter the withdraw amount"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
              />
              <button 
                onClick={handleWithdraw}
                style={{ background: "linear-gradient(135deg, #ef4444, #b91c1c)" }} // 红色按钮
              >
                Withdraw
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;