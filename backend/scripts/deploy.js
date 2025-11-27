const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying contracts");

  // 1. Deploy G_TOKEN.sol
  const GTokenFactory = await ethers.getContractFactory("G_TOKEN");
  const gToken = await GTokenFactory.deploy();
  await gToken.deployed(); 
  const gTokenAddress = gToken.address;
  console.log(`G_TOKEN (ERC20) deployed to: ${gTokenAddress}`);

  // 2. Deploy AUROUS.sol
  const AurousFactory = await ethers.getContractFactory("AUROUS");
  const aurous = await AurousFactory.deploy();
  await aurous.deployed();
  const aurousAddress = aurous.address;
  console.log(`AUROUS (ERC20) deployed to: ${aurousAddress}`);

  // 3. Deploy Staking.sol
  const StakingFactory = await ethers.getContractFactory("Staking");
  const staking = await StakingFactory.deploy(aurousAddress); 
  await staking.deployed();
  const stakingAddress = staking.address;
  console.log(`Staking deployed to: ${stakingAddress}`);

  // 4. Deploy Custodian.sol
  const porAddressSepolia = "0x694AA1769357215DE4FAC081bf1f309aDC325306";
  
  const CustodianFactory = await ethers.getContractFactory("Custodian");
  const custodian = await CustodianFactory.deploy(gTokenAddress, porAddressSepolia);
  await custodian.deployed();
  const custodianAddress = custodian.address;
  console.log(`Custodian deployed to: ${custodianAddress}`);

  // 5. Transfer the Owner permissions of G_TOKEN to the Custodian contract.
  console.log("The casting rights for G_TOKEN are being transferred to Custodian...");
  const tx = await gToken.transferOwnership(custodianAddress);
  await tx.wait(); 
  console.log("Permissions transfer successful!");

  console.log("\n--- Deployment complete ---");
  console.log(`G_TOKEN_ADDRESS="${gTokenAddress}"`);
  console.log(`AUROUS_ADDRESS="${aurousAddress}"`);
  console.log(`STAKING_ADDRESS="${stakingAddress}"`);
  console.log(`CUSTODIAN_ADDRESS="${custodianAddress}"`);
  console.log("Please save the above address and the ABIs in the artifacts/ directory!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});