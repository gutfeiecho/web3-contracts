// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {
    // 这是合约的构造函数，在合约首次部署时仅执行一次。
    // 构造函数本身没有参数。
    // 它调用了父类 ERC20 的构造函数，传入两个参数："MyToken" 作为代币名称，"MTK" 作为代币符号。
    constructor() ERC20("MyToken", "MTK") {
        _mint(msg.sender, 1000 * 10 ** decimals());
        // 在构造函数内部，调用了 `_mint` 函数（这是一个 OpenZeppelin 提供的内部函数，用于铸造新代币）。
        // `msg.sender` 是部署合约的那个账户地址。
        // `1000 * 10 ** decimals()` 计算要铸造的代币数量。`decimals()` 默认返回 18（表示小数点后 18 位）。所以这里计算结果是 1000 * (10 的 18 次方) = 1000 个代币（考虑了小数精度）。
        // 因此，这行代码的意思是：在合约部署时，向部署者（`msg.sender`）的地址发送 1000 个新创建的 MyToken 代币。
    }
}