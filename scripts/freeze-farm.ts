import { network } from "hardhat";

const { ethers } = await network.connect();
async function main() {
  const FARM_ADDRESS = "0x5Fbe833a19B46fa47133950B80C1fC2A56D8249f";

  const [owner] = await ethers.getSigners();
  console.log("Owner:", owner.address);

  const farm = new ethers.Contract(
    FARM_ADDRESS,
    ["function setRewardRate(uint256)"],
    owner
  );

  console.log("🔒 Freezing farm by setting rewardRate = 0...");
  const tx = await farm.setRewardRate(0);
  await tx.wait();

  console.log("✅ Farm frozen! No more rewards will accrue.");
}

main().catch((err) => {
  console.error("❌", err.message);
  process.exit(1);
});