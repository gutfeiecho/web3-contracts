import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  const [deployer] = await ethers.getSigners();
  const nftAddress = "0x5710b77f5461bebf594cc6886A11db239D8cBE23"; // ← 替换为你的 NFT 地址

  const NFT = await ethers.getContractAt("SimpleNFT", nftAddress);
  const tx = await NFT.mint(deployer.address);
  console.log("Minting NFT... tx:", tx.hash); // 0xd9c99ab00c6fc81d4aae8674a70aa108844567bc54f68b387df6dbf0d60c62e3
  await tx.wait();
}

main();