// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SimMarketToken is ERC20Permit, Ownable, Pausable, ReentrancyGuard {
    // 黑名单地址，禁止转账交互
    mapping(address => bool) public blackList;
    // 交易税率 基数1000，例50=5%
    uint256 public tradeTaxRate;
    // 税收接收钱包
    address public taxWallet;

    // 事件日志
    event AddBlackList(address indexed user);
    event RemoveBlackList(address indexed user);
    event TaxRateChanged(uint256 oldRate, uint256 newRate);
    event TaxWalletChanged(address oldAddr, address newAddr);

    constructor(
        string memory tokenName,
        string memory tokenSymbol,
        uint256 initSupply
    ) ERC20(tokenName, tokenSymbol) ERC20Permit(tokenName) Ownable(msg.sender) {
        // 初始发行量
        _mint(msg.sender, initSupply * 10 ** decimals());
        // 默认初始税率0，税收钱包为合约部署者
        tradeTaxRate = 0;
        taxWallet = msg.sender;
    }

    // 修饰器：黑名单拦截
    modifier notBlack(address _user) {
        require(!blackList[_user], "User in blacklist");
        _;
    }

    // ========== 1. 基础增发销毁(项目方常用) ==========
    // 铸造代币，仅管理员
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    // 销毁自身代币
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    // 销毁指定账户代币，仅管理员
    function burnFrom(address account, uint256 amount) external onlyOwner {
        _burn(account, amount);
    }

    // ========== 2. 黑名单风控功能 ==========
    // 添加黑名单
    function addBlackList(address user) external onlyOwner {
        blackList[user] = true;
        emit AddBlackList(user);
    }

    // 移出黑名单
    function removeBlackList(address user) external onlyOwner {
        blackList[user] = false;
        emit RemoveBlackList(user);
    }

    // ========== 3. 交易税费功能(盘口/分红代币通用) ==========
    // 修改税率
    function setTaxRate(uint256 newRate) external onlyOwner {
        require(newRate <= 100, "Max tax 10%");
        emit TaxRateChanged(tradeTaxRate, newRate);
        tradeTaxRate = newRate;
    }

    // 修改税收收款地址
    function setTaxWallet(address newWallet) external onlyOwner {
        require(newWallet != address(0), "Zero address");
        emit TaxWalletChanged(taxWallet, newWallet);
        taxWallet = newWallet;
    }

    // from: 转出地址, to: 接收地址, amount: 原始金额
    function _update(
        address from,
        address to,
        uint256 amount
    ) internal override notBlack(from) notBlack(to) whenNotPaused {
        // 只有在发生实际转账（from 和 to 都不是零地址）且税率大于0时才扣税
        // 注意：铸币（from=0）和销毁（to=0）通常不扣税
        if (from != address(0) && to != address(0) && tradeTaxRate > 0) {
            uint256 tax = (amount * tradeTaxRate) / 1000;
            uint256 realTransfer = amount - tax;
            
            // 1. 先调用父级转账给税收钱包
            super._update(from, taxWallet, tax);
            // 2. 再调用父级转账给接收方
            super._update(from, to, realTransfer);
        } else {
            // 没有税收，直接调用父级逻辑（支持铸币/销毁/普通转账）
            super._update(from, to, amount);
        }
    }

    // ========== 4. 紧急暂停交易(风控冻结) ==========
    function pauseTrade() external onlyOwner {
        _pause();
    }

    function unpauseTrade() external onlyOwner {
        _unpause();
    }

    // ========== 5. 批量转账功能 ==========
    function batchTransfer(address[] calldata receivers, uint256 amount) external nonReentrant {
        uint256 total = receivers.length * amount;
        require(balanceOf(msg.sender) >= total, "Balance insufficient");
        for(uint i = 0; i < receivers.length; i++){
            transfer(receivers[i], amount);
        }
    }

    // ========== 6. 常用查询工具函数 ==========
    // 查询账户余额
    function getBalance(address user) external view returns(uint256) {
        return balanceOf(user);
    }

    // 查询总发行量
    function getTotalSupply() external view returns(uint256) {
        return totalSupply();
    }

    // 判断是否黑名单
    function isBlackUser(address user) external view returns(bool) {
        return blackList[user];
    }
}