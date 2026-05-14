import { network } from "hardhat";

// 连接Hardhat配置的网络（例如Sepolia）
const { ethers } = await network.connect();

async function main() {
  // 获取hardhat.config.js里配置私钥对应的钱包地址
  const [deployer] = await ethers.getSigners();
  const nftAddress = "0x5710b77f5461bebf594cc6886A11db239D8cBE23"; // ← 替换为你的 NFT 地址
  // hardhat在项目文件夹中查找ABI,寻找编译好的SimpleNFT.sol对应的ABI文件
  const NFT = await ethers.getContractAt("SimpleNFT", nftAddress);
  // 核心操作：调用合约里的mint函数
  const tx = await NFT.mint(deployer.address);
  // 打印交易哈希0xd9c99ab00c6fc81d4aae8674a70aa108844567bc54f68b387df6dbf0d60c62e3，并等待交易被矿工打包确认
  console.log("Minting NFT... tx:", tx.hash); 
  await tx.wait();
}

main();