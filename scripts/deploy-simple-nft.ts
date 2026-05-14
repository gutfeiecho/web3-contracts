import { network } from "hardhat";

// 连接Hardhat配置的网络（例如Sepolia）
const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("部署账户:", deployer.address);

  const SimpleNFT = await ethers.getContractFactory("SimpleNFT");

  // 这里填入你的参数：名字、代号、基础URI
  const nft = await SimpleNFT.deploy("My Test NFT", "MTN", "ipfs://QmTemp123/");

  await nft.waitForDeployment();
  console.log("合约部署成功！地址:", await nft.getAddress());
}
