// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AirdropToNFT is Ownable {
    IERC20 public token;
    IERC721 public nftContract;
    uint256 public totalSupply;
    uint256 public airdropAmountPerHolder;

    mapping(address => bool) public hasClaimed;

    event Claimed(address indexed holder, uint256 amount);

    constructor(
        address _token,
        address _nftContract,
        uint256 _airdropAmountPerHolder,
        uint256 _totalSupply
    ) Ownable(msg.sender) {
        token = IERC20(_token);
        nftContract = IERC721(_nftContract);
        airdropAmountPerHolder = _airdropAmountPerHolder;
        totalSupply = _totalSupply;
    }

    // 用户自行领取（推荐）
    function claim() external {
        require(!hasClaimed[msg.sender], "Already claimed");
        require(isNFTHolder(msg.sender), "Not an NFT holder");

        hasClaimed[msg.sender] = true;
        require(token.transfer(msg.sender, airdropAmountPerHolder), "Transfer failed");

        emit Claimed(msg.sender, airdropAmountPerHolder);
    }

    // 检查是否持有至少 1 个该 NFT
    function isNFTHolder(address account) public view returns (bool) {
        // 注意：这仅适用于 totalSupply 不大的情况！
        // 对于大集合，应在链下计算快照，或使用 Merkle Airdrop
        for (uint256 i = 0; i < totalSupply; i++) {
            if (nftContract.ownerOf(i) == account) {
                return true;
            }
        }
        return false;
    }

    // Owner 可批量空投（谨慎使用，gas 高）
    function batchClaim(address[] calldata recipients) external onlyOwner {
        for (uint256 i = 0; i < recipients.length; i++) {
            address recipient = recipients[i];
            if (!hasClaimed[recipient] && isNFTHolder(recipient)) {
                hasClaimed[recipient] = true;
                token.transfer(recipient, airdropAmountPerHolder);
                emit Claimed(recipient, airdropAmountPerHolder);
            }
        }
    }
}