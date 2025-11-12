import { network } from "hardhat";
const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // 1. 部署 MockToken
  const MockToken = await ethers.getContractFactory("MockToken");
  const token = await MockToken.deploy("MyTokenDeFi", "MTKD", 1000000); // 100 万初始供应
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("MockToken deployed to:", tokenAddress); // 0xAEb87b6BE94f99f4f5d105FCe443F1e9202b91BE

  // 2. 部署 YieldFarm，使用刚部署的代币地址
  const YieldFarm = await ethers.getContractFactory("SimpleYieldFarm");
  const farm = await YieldFarm.deploy(tokenAddress);
  await farm.waitForDeployment();
  const farmAddress = await farm.getAddress();
  console.log("YieldFarm deployed to:", farmAddress); // 0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f

  // 3. （可选）给测试账户发一些代币
  await token.mint(deployer.address, ethers.parseUnits("10000", 18));
  console.log("Minted 10,000 MTK to deployer");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});