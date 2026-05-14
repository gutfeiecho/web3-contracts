// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
/**
 * 作用：发行和管理一种独一无二的数字资产（NFT）
 * @title 功能完整、安全可用的ERC-721NFT合约
 * 符合ERC-721标准
 * 兼容所有NFT市场（如OpenSea、Blur）和钱包
 */
contract SimpleNFT is ERC721, Ownable {
    uint256 private _nextTokenId; // 替代 Counters.Counter

    string public baseTokenURI;

    // 身份定义(constructor)
    constructor(string memory name, string memory symbol, string memory baseURI)
        ERC721(name, symbol)
        Ownable(msg.sender)
    {
        baseTokenURI = baseURI;
    }

    // 铸造(mint)
    // 这是一个“白名单”模式的铸造函数，onlyOwner修饰符意味着只有合约的拥有者才可以调用这个函数
    // 普通用户不能自己点按钮铸造，必须由你在后台调用 mint(用户地址) 把 NFT 发给他们。这适合做“空投”或者“管理员发放证书”。
    function mint(address to) external onlyOwner {
        uint256 tokenId = _nextTokenId;
        _nextTokenId += 1; // 直接自增，Solidity 0.8+ 自动防溢出
        _safeMint(to, tokenId);
    }

    function _baseURI() internal view override returns (string memory) {
        return baseTokenURI;
    }

    // 元数据管理(setBaseURI)
    function setBaseURI(string memory _newBaseURI) external onlyOwner {
        baseTokenURI = _newBaseURI;
    }

    // ID管理：使用一个计数器，每铸造一个，ID就自动加1，保证每个NFT都是唯一的。
    function nextTokenId() external view returns (uint256) {
        return _nextTokenId;
    }
}