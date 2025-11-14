import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // ===== 配置地址 =====
  const TOKEN_ADDRESS = "0xAEb87b6BE94f99f4f5d105FCe443F1e9202b91BE"; // MockToken
  const FARM_ADDRESS = "0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f";   // SimpleYieldFarm

  const [user] = await ethers.getSigners();
  console.log("User address:", user.address);

  // ===== 连接已部署的合约 =====
  const Token = await ethers.getContractFactory("MockToken");
  const Farm = await ethers.getContractFactory("SimpleYieldFarm");

  const token = Token.attach(TOKEN_ADDRESS);
  const farm = Farm.attach(FARM_ADDRESS);

  // ===== 1. 确保用户有代币（如果没 mint 过）=====
  const userBalance = await token.balanceOf(user.address);
  if (userBalance === 0n) {
    console.log("User has no tokens. Minting 10,000 MTKD...");
    await token.mint(user.address, ethers.parseUnits("10000", 18));
  }

  // ===== 2. 授权农场合约使用代币 =====
  console.log("\n✅ Step 1: Approving farm to spend tokens...");
  const approveTx = await token.approve(FARM_ADDRESS, ethers.parseUnits("5000", 18));
  await approveTx.wait();
  console.log("Approved.");

  // ===== 3. 存入 1000 代币 =====
  console.log("\n✅ Step 2: Depositing 1000 tokens into farm...");
  const depositTx = await farm.deposit(ethers.parseUnits("1000", 18));
  await depositTx.wait();
  console.log("Deposited successfully.");

  // ===== 4. 立即查询待领取收益（应为 0，因为刚存入）=====
  let pending = await farm.pendingReward(user.address);
  console.log("\n🕒 Pending reward right after deposit:", ethers.formatUnits(pending, 18));

  // ===== 5. 等待 10 秒（模拟时间流逝）=====
  console.log("\n⏳ Waiting 10 seconds for rewards to accumulate...");
  await new Promise(resolve => setTimeout(resolve, 10000));

  // ===== 6. 再次查询待领取收益 =====
  pending = await farm.pendingReward(user.address);
  console.log("🕒 Pending reward after 10s:", ethers.formatUnits(pending, 18), "MTKD");

  // ===== 7. 部分提取（例如提取 500 本金）→ 会自动领取奖励 =====
  console.log("\n✅ Step 3: Withdrawing 500 principal (rewards auto-claimed)...");
  const withdrawTx = await farm.withdraw(ethers.parseUnits("500", 18));
  await withdrawTx.wait();
  console.log("Withdrew 500 principal + claimed rewards.");

  // ===== 8. 查询剩余存款 =====
  const remainingBalance = await farm.balances(user.address);
  console.log("Remaining staked balance:", ethers.formatUnits(remainingBalance, 18));

  // ===== 9. 全部取出（包括剩余本金 + 新产生的奖励）=====
  console.log("\n✅ Step 4: Withdrawing ALL remaining...");
  const withdrawAllTx = await farm.withdrawAll();
  await withdrawAllTx.wait();
  console.log("Withdrew all!");

  // ===== 10. 最终检查用户余额 =====
  const finalTokenBalance = await token.balanceOf(user.address);
  console.log("\n💰 Final user token balance:", ethers.formatUnits(finalTokenBalance, 18), "MTKD");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });