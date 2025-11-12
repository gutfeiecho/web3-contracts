// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NFTStaking is ReentrancyGuard, Ownable {
    IERC721 public nftContract;
    IERC20 public rewardToken;

    // 每秒每 NFT 奖励多少代币（例如 0.001 token/秒）
    uint256 public rewardRatePerTokenPerSecond;

    // 记录每个用户质押的 NFT 列表
    mapping(address => uint256[]) public stakedTokens;
    // 记录每个 NFT 的质押开始时间
    mapping(uint256 => uint256) public tokenStakedAt;
    // 记录每个 NFT 是否已被质押（防重复）
    mapping(uint256 => bool) public isStaked;

    event Staked(address indexed user, uint256 tokenId);
    event Unstaked(address indexed user, uint256 tokenId, uint256 reward);

    constructor(
        address _nftContract,
        address _rewardToken,
        uint256 _rewardRatePerTokenPerSecond
    ) Ownable(msg.sender) {
        nftContract = IERC721(_nftContract);
        rewardToken = IERC20(_rewardToken);
        rewardRatePerTokenPerSecond = _rewardRatePerTokenPerSecond;
    }

    function stake(uint256 tokenId) external nonReentrant {
        require(!isStaked[tokenId], "Already staked");
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not owner");

        // 将 NFT 转给合约
        nftContract.transferFrom(msg.sender, address(this), tokenId);

        isStaked[tokenId] = true;
        tokenStakedAt[tokenId] = block.timestamp;
        stakedTokens[msg.sender].push(tokenId);

        emit Staked(msg.sender, tokenId);
    }

    function unstake(uint256 tokenId) external nonReentrant {
        require(isStaked[tokenId], "Not staked");
        require(
            stakedTokens[msg.sender].length > 0 &&
            contains(stakedTokens[msg.sender], tokenId),
            "Not your staked token"
        );

        // 计算应得奖励
        uint256 stakedTime = block.timestamp - tokenStakedAt[tokenId];
        uint256 reward = stakedTime * rewardRatePerTokenPerSecond;

        // 发放奖励
        if (reward > 0) {
            require(rewardToken.transfer(msg.sender, reward), "Reward transfer failed");
        }

        // 归还 NFT
        delete isStaked[tokenId];
        nftContract.transferFrom(address(this), msg.sender, tokenId);

        // 从用户列表中移除（简单起见，不清空数组，只标记）
        // 实际项目建议用更高效的数据结构
        removeTokenFromList(msg.sender, tokenId);

        emit Unstaked(msg.sender, tokenId, reward);
    }

    // 工具函数：检查数组是否包含 tokenId
    function contains(uint256[] storage arr, uint256 tokenId) internal view returns (bool) {
        for (uint256 i = 0; i < arr.length; i++) {
            if (arr[i] == tokenId) return true;
        }
        return false;
    }

    // 工具函数：从数组中移除 tokenId（简单实现）
    function removeTokenFromList(address user, uint256 tokenId) internal {
        uint256[] storage arr = stakedTokens[user];
        for (uint256 i = 0; i < arr.length; i++) {
            if (arr[i] == tokenId) {
                arr[i] = arr[arr.length - 1];
                arr.pop();
                break;
            }
        }
    }

    // 查看某 NFT 可领取奖励
    function pendingReward(uint256 tokenId) external view returns (uint256) {
        if (!isStaked[tokenId]) return 0;
        uint256 stakedTime = block.timestamp - tokenStakedAt[tokenId];
        return stakedTime * rewardRatePerTokenPerSecond;
    }

    // Owner 可调整奖励率
    function setRewardRate(uint256 _newRate) external onlyOwner {
        rewardRatePerTokenPerSecond = _newRate;
    }
}