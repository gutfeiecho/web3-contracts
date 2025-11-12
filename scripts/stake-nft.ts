import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("🚀 ~ main ~ deployer:", deployer);

  const nftAddress = "0x5710b77f5461bebf594cc6886A11db239D8cBE23";
  const stakingAddress = "0xa0Dfee39DBd3f70881e75B5dD4D38726ea7619ae";

  // 1. 获取 NFT 合约并授权给质押合约
  const NFT = await ethers.getContractAt("SimpleNFT", nftAddress);
  
  console.log("Approving NFT for staking...");
  const approveTx = await NFT.approve(stakingAddress, 0); // TokenID=0
  await approveTx.wait();
  console.log("✅ Approved Token ID 0 for staking");

  // 2. 调用质押合约的 stake()
  const Staking = await ethers.getContractAt("NFTStaking", stakingAddress);
  console.log("Staking NFT...");
  const stakeTx = await Staking.stake(0); // 质押 TokenID=0
  await stakeTx.wait();
  console.log("✅ Staked Token ID 0!");
}

main();