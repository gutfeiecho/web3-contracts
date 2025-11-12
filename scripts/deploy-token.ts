import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
    // 1. 获取合约工厂（基于contracts/MyToken.sol）
    const MyToken = await ethers.getContractFactory("MyToken");

    // 2. 部署合约
    console.log("Deploying MyToken to Sepolia...");
    const myToken = await MyToken.deploy();

    // 3. 等待部署完成（确定上链）
    await myToken.waitForDeployment();

    // 4. 获取部署地址
    const tokenAddress = await myToken.getAddress();
    console.log(`✅ MyToken deployed to: ${tokenAddress}`); // 0xb07ef8a5457832fF03Dfc8D5aE4402F9000180F7
    console.log(`🔗 View on Sepolia Explorer: https://sepolia.etherscan.io/address/${tokenAddress}`);

}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
})