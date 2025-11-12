import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
    const [signer] = await ethers.getSigners();
    const balance = await ethers.provider.getBalance(signer);
    console.log("Balance:", ethers.formatEther(balance), "Sepolia ETH");
}

main();