const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DEXPool Contract", function () {
    let MyToken, token;
    let DEXPool, pool;
    let owner, user;

    beforeEach(async function () {
        // 获取合约工厂
        [owner, user] = await ethers.getSigners();
        MyToken = await ethers.getContractFactory("MyToken");
        DEXPool = await ethers.getContractFactory("DEXPool");

        // 部署代币合约
        token = await MyToken.deploy();
        await token.waitForDeployment();

        // 部署流动性池合约，并传入代币地址
        pool = await DEXPool.deploy(await token.getAddress());
        await pool.waitForDeployment();

        // 给测试用户转一些代币
        await token.transfer(user.address, ethers.parseEther("1000"));
    });

    it("Should allow adding liquidity", async function () {
        // 用户先授权合约使用他的代币
        await token.connect(user).approve(await pool.getAddress(), ethers.parseEther("100"));
        // 用户添加流动性
        await pool.connect(user).addLiquidity({ value: ethers.parseEther("1") });

        // 检查合约的代币余额是否增加
        expect(await token.balanceOf(await pool.getAddress())).to.equal(ethers.parseEther("100"));
    });

    it("Should allow buying tokens", async function () {
        // 先添加流动性
        await token.approve(await pool.getAddress(), ethers.parseEther("100"));
        await pool.addLiquidity({ value: ethers.parseEther("1") });

        // 用户购买代币
        const initialBalance = await token.balanceOf(user.address);
        await pool.connect(user).buyTokens({ value: ethers.parseEther("0.1") });
        const finalBalance = await token.balanceOf(user.address);

        // 检查用户代币余额是否增加
        expect(finalBalance).to.be.greaterThan(initialBalance);
    });
});