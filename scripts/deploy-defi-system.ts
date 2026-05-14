import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
    console.log("Deploying contracts to Sepolia...");

    // 1. 部署 MyToken 合约
    const MyToken = await ethers.getContractFactory("MyDeFiToken");
    const token = await MyToken.deploy();
    await token.waitForDeployment();
    console.log("MyDeFiToken deployed to:", await token.getAddress());

    // 2. 部署 DEXPool 合约，并传入刚部署的 Token 地址
    const DEXPool = await ethers.getContractFactory("DEXPool");
    const pool = await DEXPool.deploy(await token.getAddress());
    await pool.waitForDeployment();
    console.log("DEXPool deployed to:", await pool.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});