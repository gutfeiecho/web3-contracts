import { network } from "hardhat";

const { ethers } = await network.connect();
/**
 * 一整套NFT生态系统
 * 第一幕：发行“钱”（MockToken）
 * 动作：它首先创建了一个名为 "Reward Token" (代号 RWD) 的虚拟货币。
 * 目的：在这个生态里，你需要一种“钱”来发工资（奖励）或者发红包（空投）。
 * 结果：你得到了一个代币合约地址（0x4222...），并且系统自动给你铸造了 100 万个 RWD 作为启动资金。
 * 第二幕：发行“画”（SimpleNFT）
 * 动作：接着，它部署了你熟悉的 SimpleNFT 合约，并给自己铸造了第 0 号 NFT。
 * 目的：这是生态里的核心资产。
 * 结果：你得到了一个 NFT 合约地址（0x5710...），并且你的钱包里已经有了一个 NFT。
 * 第三幕：搭建“银行”（NFTStaking）
 * 动作：这里部署了一个质押合约。注意看参数，它把刚才的 NFT 地址 和 代币地址 都传了进去。
 * 目的：这个合约的逻辑是：“如果你把 NFT 存到我这里（质押），我就按每秒 0.001 个 RWD 的利率给你发工资”。
 * 关键一步：token.transfer 这行代码非常关键！它把 50 万个 RWD 转进了质押合约里。如果不做这一步，质押合约里没钱，就没法给你发奖励。
 * 第四幕：搭建“红包台”（AirdropToNFT）
 * 动作：最后部署了一个空投合约。
 * 目的：这个合约的逻辑是：“只要你持有我们的 NFT，就可以来这里领 100 个 RWD”。
 * 关键一步：同样，它也给空投合约转了 100 个 RWD，确保有人来领红包时，合约里有钱发。
 */
async function main() {
  // 从hardhat.config.ts的networks.sepolia.accounts中获取到地址信息
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // ===== 1. 部署 ERC-20 代币（用于奖励和空投）=====
  const MockToken = await ethers.getContractFactory("MockToken");
  const token = await MockToken.deploy("Reward Token", "RWD", 1000000);
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("✅ MockToken deployed to:", tokenAddress); // 0x422277340d6f55f16A2e873fac621146c5b4772f

  // 铸造一些代币给部署者（用于后续转入质押/空投合约）
  // const initialSupply = ethers.parseEther("1000000"); // 100万 RWD
  // await token.mint(deployer.address, initialSupply);
  console.log("💰 Minted 1,000,000 RWD to deployer");

  // ===== 2. 部署 NFT 合约 =====
  const SimpleNFT = await ethers.getContractFactory("SimpleNFT");
  const nft = await SimpleNFT.deploy(
    "My Cool NFT",
    "MCN",
    "ipfs://QmTemp123/" // 替换为你的实际 baseURI
  );
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("✅ SimpleNFT deployed to:", nftAddress); // 0x5710b77f5461bebf594cc6886A11db239D8cBE23

  // 给自己 mint 一个 NFT（用于测试质押）
  await nft.mint(deployer.address);
  console.log("🎁 Minted 1 NFT to deployer (Token ID: 0)");

  // ===== 3. 部署 NFT 质押合约 =====
  const NFTStaking = await ethers.getContractFactory("NFTStaking");
  const rewardRate = ethers.parseUnits("0.001", 18); // 每秒 0.001 RWD（可调整）
  const staking = await NFTStaking.deploy(nftAddress, tokenAddress, rewardRate);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress(); 
  console.log("✅ NFTStaking deployed to:", stakingAddress); // 0xa0Dfee39DBd3f70881e75B5dD4D38726ea7619ae

  // 将奖励代币转入质押合约（否则无法发放奖励！）
  await token.transfer(stakingAddress, ethers.parseEther("500000")); // 转 50万 RWD
  console.log("💸 Transferred 500,000 RWD to Staking contract");

  // ===== 4. 部署 NFT 空投合约 =====
  const totalNFTSupply = 1; // 假设目前只 mint 了 1 个 NFT
  const airdropAmount = ethers.parseEther("100"); // 每个持有者 100 RWD
  const AirdropToNFT = await ethers.getContractFactory("AirdropToNFT"); // 0xBc6BaF8B995B38ba80046C35F1958101F3d479cf
  const airdrop = await AirdropToNFT.deploy(
    tokenAddress,
    nftAddress,
    airdropAmount,
    totalNFTSupply
  );
  await airdrop.waitForDeployment();
  const airdropAddress = await airdrop.getAddress();
  console.log("✅ AirdropToNFT deployed to:", airdropAddress);

  // 将空投代币转入空投合约
  await token.transfer(airdropAddress, ethers.parseEther("100"));
  console.log("📨 Transferred 100 RWD to Airdrop contract");

  // ===== 最终输出 =====
  console.log("\n📋 Deployment Summary:");
  console.log("Token (RWD):", tokenAddress);
  console.log("NFT (MCN):", nftAddress);
  console.log("Staking:", stakingAddress);
  console.log("Airdrop:", airdropAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});