// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract DEXPool is ReentrancyGuard {
    IERC20 public immutable token; // 代币地址，部署后不可变
    uint256 public tokenReserve;   // 池中代币储备量
    uint256 public ethReserve;     // 池中ETH储备量

    // 事件，用于前端监听
    event LiquidityAdded(address indexed provider, uint256 tokenAmount, uint256 ethAmount);
    event TokensSwapped(address indexed buyer, uint256 ethAmount, uint256 tokenAmount);

    constructor(address _tokenAddress) {
        token = IERC20(_tokenAddress);
    }

    // 添加流动性
    function addLiquidity() public payable nonReentrant {
        require(msg.value > 0, "ETH amount must be > 0");

        // 将用户的代币从用户账户转移到合约
        uint256 tokenAmount = token.balanceOf(address(this));
        token.transferFrom(msg.sender, address(this), tokenAmount);

        // 更新储备量
        tokenReserve += tokenAmount;
        ethReserve += msg.value;

        emit LiquidityAdded(msg.sender, tokenAmount, msg.value);
    }

    // 使用 ETH 购买代币
    function buyTokens() public payable nonReentrant {
        require(msg.value > 0, "ETH amount must be > 0");
        require(token.balanceOf(address(this)) > 0, "Pool has no tokens");

        // 简化的价格计算：1 ETH = (tokenReserve / ethReserve) 个代币
        uint256 tokenAmount = (tokenReserve * msg.value) / ethReserve;
        require(tokenAmount > 0, "Calculated token amount is 0");

        // 更新储备量
        ethReserve += msg.value;
        tokenReserve -= tokenAmount;

        // 将代币从合约转移到用户账户
        token.transfer(msg.sender, tokenAmount);

        emit TokensSwapped(msg.sender, msg.value, tokenAmount);
    }
}