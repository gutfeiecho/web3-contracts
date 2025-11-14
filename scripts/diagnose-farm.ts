import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // ====== 配置区（请填写你的实际地址）======
  const FARM_ADDRESS = "0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f";
  const STAKING_TOKEN_ADDRESS = "0xAEb87b6BE94f99f4f5d105FCe443F1e9202b91BE"; // ← 示例，请确认！
  const USER_ADDRESS = "0x7E4A0462749357B00A81b4e5002148833BE8e1d8";
  // =========================================

  console.log("🔍 Diagnosing SimpleYieldFarm (custom logic)...\n");

  const token = await ethers.getContractAt("MockToken", STAKING_TOKEN_ADDRESS);
  const farm = await ethers.getContractAt("SimpleYieldFarm", FARM_ADDRESS);

  // 获取 decimals
  const decimals = await token.decimals();
  const formatToken = (wei: bigint) => ethers.formatUnits(wei, decimals);
  console.log(`ℹ️ Token Decimals: ${decimals}\n`);

  // 1. Farm 合约总余额
  const contractBalance = await farm.getContractBalance();
  console.log(`🏦 Farm Contract Balance (stakingToken):`);
  console.log(`   Raw: ${contractBalance}`);
  console.log(`   Human: ${formatToken(contractBalance)} MTKD\n`);

  // 2. 用户状态
  const userBalance = await farm.balances(USER_ADDRESS);
  const lastClaimTime = await farm.lastClaimTime(USER_ADDRESS); // bigint

  // 安全地转为 number（时间戳在 JS 安全整数范围内）
  const lastClaimTimeNum = Number(lastClaimTime);
  const now = Math.floor(Date.now() / 1000);

  console.log(`👤 User Info for ${USER_ADDRESS}:`);
  console.log(`   Deposited: ${formatToken(userBalance)} MTKD`);
  console.log(`   Last Claim Time: ${new Date(lastClaimTimeNum * 1000).toISOString()}`);
  console.log(`   Time Since Last Claim: ${now - lastClaimTimeNum} seconds\n`);

  // 3. 待领取奖励
  const pending = await farm.pendingReward(USER_ADDRESS);
  console.log(`🎁 Pending Reward:`);
  console.log(`   Raw: ${pending}`);
  console.log(`   Human: ${formatToken(pending)} MTKD\n`);

  // 4. 全局参数
  const totalStaked = await farm.totalStaked();
  const rewardRate = await farm.rewardRate();
  const owner = await farm.owner();

  console.log(`🌍 Global State:`);
  console.log(`   Total Staked: ${formatToken(totalStaked)} MTKD`);
  console.log(`   Reward Rate: ${formatToken(rewardRate)} MTKD per second`);
  console.log(`   Daily Emission (if fully staked): ≈ ${formatToken(rewardRate * 86400n)} MTKD/day`);
  console.log(`   Owner: ${owner}\n`);

  // 5. 关键诊断：比较 pending 和 contract balance（都是 bigint）
  console.log(`💡 Critical Checks:`);
  if (pending > contractBalance) {
    console.log(`   ❌ CRITICAL: Pending reward (${formatToken(pending)}) > Farm balance (${formatToken(contractBalance)})`);
    console.log(`      → Any deposit/withdraw will revert until resolved!`);
  } else {
    console.log(`   ✅ Farm has enough balance to cover pending rewards.`);
  }

  // 检查 rewardRate 是否过高
  const highRateThreshold = ethers.parseEther("0.1"); // 0.1 MTKD/sec
  if (rewardRate >= highRateThreshold) {
    console.log(`   ⚠️ Warning: Reward rate is very high (${formatToken(rewardRate)} MTKD/sec). Consider reducing it.`);
  }
}

main().catch((error) => {
  console.error("🚨 Error:", error);
  process.exitCode = 1;
});