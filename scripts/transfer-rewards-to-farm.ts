import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // 替换为你的实际合约地址 👇
  const MOCK_TOKEN_ADDRESS = "0xAEb87b6BE94f99f4f5d105FCe443F1e9202b91BE";     // 你的 MockToken 地址
  const FARM_ADDRESS = "0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f";           // 你的 SimpleYieldFarm 地址
  const REWARD_AMOUNT = ethers.parseEther("500000");          // 要转的数量（注意：你的代币 decimals=0）

  const [deployer] = await ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  // 获取已部署的 MockToken 实例
  const MockToken = await ethers.getContractFactory("MockToken");
  const token = MockToken.attach(MOCK_TOKEN_ADDRESS);

  // 检查 deployer 余额
  const balance = await token.balanceOf(deployer.address);
  console.log(`Deployer MTKD balance: ${balance.toString()}`);

  if (balance < REWARD_AMOUNT) {
    throw new Error(`Insufficient balance. Need ${REWARD_AMOUNT}, have ${balance}`);
  }

  // 执行转账：deployer → farm
  console.log(`Transferring ${REWARD_AMOUNT} MTKD to Farm at ${FARM_ADDRESS}...`);
  const tx = await token.transfer(FARM_ADDRESS, REWARD_AMOUNT);
  await tx.wait();

  console.log("✅ Transfer successful!");
  
  // 验证 farm 余额
  const farmBalance = await token.balanceOf(FARM_ADDRESS);
  console.log(`Farm contract MTKD balance: ${farmBalance.toString()}`);
}

main().catch((error) => {
  console.error("Error:", error);
  process.exitCode = 1;
});