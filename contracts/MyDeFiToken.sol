// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyDeFiToken is ERC20 {
    // 构造函数，在部署时一次性铸造 1,000,000 个代币给部署者
    constructor() ERC20("MyDeFiToken", "MDT") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }
}