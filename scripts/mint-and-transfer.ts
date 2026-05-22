import { network } from "hardhat";

const { ethers } = await network.connect();

async function main() {
  // 1. 替换为你刚刚部署成功的合约地址
  const contractAddress = "0xbE68ca10151Bc89156D4BeBE90BC9Bda7dc631BE"; 

  // 2. 获取部署者（Owner）的签名者
  const [owner] = await ethers.getSigners();
  console.log("当前操作账户（Owner）:", owner.address);

  // 3. 获取合约实例
  const SimMarketToken = await ethers.getContractAt("SimMarketToken", contractAddress); 

  // 4. 铸造 50 万枚代币
  // 注意：你的合约 mint 函数接收的是原始数值，需要乘以 10的18次方（decimals）
  const mintAmount = ethers.parseUnits("500000", 18); 
  console.log("正在铸造 500,000 枚代币...");
  const mintTx = await SimMarketToken.mint(owner.address, mintAmount);
  await mintTx.wait();
  console.log("✅ 铸造成功！交易哈希:", mintTx.hash); // 0xb6c96b4a49d2104d58463d1dcf07cf4b44d32dc964c9e69fa173be91555ec158

  // 5. 转账 20 万枚代币到指定地址
  const transferAmount = ethers.parseUnits("200000", 18);
  const receiverAddress = "0x25E1fDa593F3a485E275a75785A9BFc0Bf3B4E73";
  
  console.log(`正在向 ${receiverAddress} 转账 200,000 枚代币...`);
  const transferTx = await SimMarketToken.transfer(receiverAddress, transferAmount);
  await transferTx.wait();
  console.log("✅ 转账成功！交易哈希:", transferTx.hash); // 0xd345c78700f59743896f8568a6e4fedd42be896eac9d9057b3f386ee1827c14a
 
  // 6. 查询并打印最终余额
  const ownerBalance = await SimMarketToken.balanceOf(owner.address);
  const receiverBalance = await SimMarketToken.balanceOf(receiverAddress);
  console.log("\n--- 最终余额查询 ---");
  console.log("Owner 余额:", ethers.formatUnits(ownerBalance, 18));
  console.log("接收方余额:", ethers.formatUnits(receiverBalance, 18));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});