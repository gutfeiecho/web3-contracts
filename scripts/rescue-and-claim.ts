import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const FARM_ADDRESS = "0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f";
  const STAKING_TOKEN_ADDRESS = "0xAEb87b6BE94f99f4f5d105FCe443F1e9202b91BE";
  const USER_ADDRESS = "0x7E4A0462749357B00A81b4e5002148833BE8e1d8";

  const [deployer] = await ethers.getSigners();

  const tokenAbi = [
    "function balanceOf(address) view returns (uint256)",
    "function decimals() view returns (uint8)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function mint(address to, uint256 amount)",
  ];

  const farmAbi = [
    "function pendingReward(address) view returns (uint256)",
    "function balances(address) view returns (uint256)",
    "function withdrawAll()",
  ];

  const token = new ethers.Contract(STAKING_TOKEN_ADDRESS, tokenAbi, deployer);
  const farm = new ethers.Contract(FARM_ADDRESS, farmAbi, deployer);

  const decimals = await token.decimals();
  const format = (value: bigint) => ethers.formatUnits(value, decimals);

  const pending = (await farm.pendingReward(USER_ADDRESS)) as bigint;
  const userStaked = (await farm.balances(USER_ADDRESS)) as bigint;
  const farmBalance = (await token.balanceOf(FARM_ADDRESS)) as bigint;

  console.log(`\n📊 Current State:`);
  console.log(`   User Staked: ${format(userStaked)} MTKD`);
  console.log(`   Pending Reward: ${format(pending)} MTKD`);
  console.log(`   Farm Balance: ${format(farmBalance)} MTKD`);

  if (pending === 0n && userStaked === 0n) {
    console.log("\n✅ Nothing to claim.");
    return;
  }

  // 🔑 关键修复：total needed = principal + reward
  const totalNeeded = userStaked + pending;
  if (farmBalance < totalNeeded) {
    const shortfall = totalNeeded - farmBalance;
    const buffer = ethers.parseEther("10000"); // 10k buffer
    const mintAmount = shortfall + buffer;

    console.log(`\n⚠️ Farm needs ${format(totalNeeded)} but has ${format(farmBalance)}`);
    console.log(`   Minting ${format(mintAmount)}...`);

    const mintTx = await token.mint(deployer.address, mintAmount);
    await mintTx.wait();
    console.log("✅ Minted");

    const transferTx = await token.transfer(FARM_ADDRESS, mintAmount);
    await transferTx.wait();
    console.log("✅ Sent to Farm");
  }

  console.log(`\n💰 Calling withdrawAll()...`);
  const withdrawTx = await farm.withdrawAll();
  await withdrawTx.wait();
  console.log("✅ Success!");
}

main().catch((error) => {
  console.error("\n🚨 Error:", error.message || error);
  process.exit(1);
});