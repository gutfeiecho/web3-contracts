import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // MyToken 合约地址（Sepolia 上已部署的）
  const MY_TOKEN_ADDRESS = "0xb07ef8a5457832fF03Dfc8D5aE4402F9000180F7";

  const Airdrop = await ethers.getContractFactory("Airdrop");
  const airdrop = await Airdrop.deploy(MY_TOKEN_ADDRESS);

  await airdrop.waitForDeployment();

  console.log("✅ Airdrop deployed to:", await airdrop.getAddress()); // 0xC9855e294DEe27E7D3f4C17AF15699bC3a80BFBA
  console.log("🔗 Token address used:", MY_TOKEN_ADDRESS);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});