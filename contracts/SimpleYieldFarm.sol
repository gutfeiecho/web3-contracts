// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Simple Yield Farm - DeFi 示例
contract SimpleYieldFarm is ReentrancyGuard, Ownable {
    IERC20 public stakingToken;      // 用户存入的代币（如 USDC）
    uint256 public rewardRate = 1e18; // 每秒奖励 1 个奖励代币（假设 rewardToken 精度为 18）

    // 用户存款信息
    mapping(address => uint256) public balances;
    mapping(address => uint256) public lastClaimTime;

    // 总存款额（用于计算 APY）
    uint256 public totalStaked;

    event Deposited(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 principal, uint256 reward);

    constructor(address _stakingToken) Ownable(msg.sender) {
        require(_stakingToken != address(0), "Invalid token");
        stakingToken = IERC20(_stakingToken);
    }

    /// @notice 存入代币开始赚取收益
    function deposit(uint256 amount) external nonReentrant {
        require(amount > 0, "Amount must be > 0");

        // 更新用户上次领取时间（避免重复计息）
        _claimReward(msg.sender);

        // 转入代币
        require(stakingToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");

        // 更新状态
        balances[msg.sender] += amount;
        totalStaked += amount;

        emit Deposited(msg.sender, amount);
    }

    /// @notice 提取本金 + 收益（内部逻辑）
    function _withdraw(address user, uint256 amount) internal nonReentrant {
        require(amount > 0 && amount <= balances[user], "Invalid amount");

        _claimReward(user);

        // 提取本金
        balances[user] -= amount;
        totalStaked -= amount;
        require(stakingToken.transfer(user, amount), "Transfer failed");

        emit Withdrawn(user, amount, 0); // 注意：奖励已在 _claimReward 中发放
    }

    /// @notice 提取指定金额
    function withdraw(uint256 amount) external {
        _withdraw(msg.sender, amount);
    }

    /// @notice 全部取出
    function withdrawAll() external {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "No balance");
        _withdraw(msg.sender, amount);
    }

    /// @notice 计算并发放奖励（内部函数）
    function _claimReward(address user) internal {
        uint256 reward = _calculateReward(user);
        if (reward > 0) {
            // 注意：这里简化处理，实际项目应使用单独的 rewardToken
            // 本例中我们直接用 stakingToken 作为奖励（仅用于演示）
            require(stakingToken.transfer(user, reward), "Reward transfer failed");
        }
        lastClaimTime[user] = block.timestamp;
    }

    /// @notice 计算用户应得奖励
    function _calculateReward(address user) internal view returns (uint256) {
        if (balances[user] == 0) return 0;
        uint256 timeElapsed = block.timestamp - lastClaimTime[user];
        // 奖励 = 存款额 * 时间（秒） * 奖励率 / 1e18（精度调整）
        return (balances[user] * timeElapsed * rewardRate) / 1e18;
    }

    /// @notice 查看可领取奖励
    function pendingReward(address user) external view returns (uint256) {
        return _calculateReward(user);
    }

    /// @notice Owner 可调整奖励率（谨慎使用！）
    function setRewardRate(uint256 _newRate) external onlyOwner {
        rewardRate = _newRate;
    }

    /// @notice 合约余额（用于检查）
    function getContractBalance() external view returns (uint256) {
        return stakingToken.balanceOf(address(this));
    }
}