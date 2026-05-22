import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  console.log("开始部署代币合约...");

  // 1. 获取合约工厂
  const Token = await ethers.getContractFactory("SimMarketToken");

  // 2. 部署合约（传入 3 个参数：名称、符号、初始发行量）
  // 你可以自己改名字、符号、总量
  const token = await Token.deploy(
    "MyMarketToken",  // 代币全称
    "MMT",            // 代币符号
    1000000           // 初始发行总量（100万枚）
  );

  // 3. 等待部署上链
  await token.waitForDeployment();

  // 4. 输出部署结果
  const address = await token.getAddress(); // 0xbE68ca10151Bc89156D4BeBE90BC9Bda7dc631BE
  console.log(`✅ 代币合约部署成功！`);
  console.log(`合约地址：${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });