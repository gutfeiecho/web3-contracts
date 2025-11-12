// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
/**
 * @title 功能完整、安全可用的ERC-721NFT合约
 * 符合ERC-721标准
 * 兼容所有NFT市场（如OpenSea、Blur）和钱包
 */
contract SimpleNFT is ERC721, Ownable {
    uint256 private _nextTokenId; // 替代 Counters.Counter

    string public baseTokenURI;

    constructor(string memory name, string memory symbol, string memory baseURI)
        ERC721(name, symbol)
        Ownable(msg.sender)
    {
        baseTokenURI = baseURI;
    }

    function mint(address to) external onlyOwner {
        uint256 tokenId = _nextTokenId;
        _nextTokenId += 1; // 直接自增，Solidity 0.8+ 自动防溢出
        _safeMint(to, tokenId);
    }

    function _baseURI() internal view override returns (string memory) {
        return baseTokenURI;
    }

    function setBaseURI(string memory _newBaseURI) external onlyOwner {
        baseTokenURI = _newBaseURI;
    }

    // 可选：提供当前 ID 查询
    function nextTokenId() external view returns (uint256) {
        return _nextTokenId;
    }
}