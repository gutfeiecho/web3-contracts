// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Batch Airdrop Tool for ERC20 Tokens
/// @notice Allows owner to airdrop tokens from their own balance (via approve)
contract Airdrop is ReentrancyGuard {
    IERC20 public immutable token;

    error LengthMismatch();
    error ZeroAddress();

    constructor(address _token) {
        if (_token == address(0)) revert ZeroAddress();
        token = IERC20(_token);
    }

    /// @dev Airdrop tokens from caller's balance to multiple recipients
    /// @param recipients List of recipient addresses
    /// @param amounts List of amounts (same length as recipients)
    function multiTransferFrom(
        address[] calldata recipients,
        uint256[] calldata amounts
    ) external nonReentrant {
        if (recipients.length != amounts.length) revert LengthMismatch();

        IERC20 _token = token;
        for (uint256 i = 0; i < recipients.length; i++) {
            if (recipients[i] == address(0)) revert ZeroAddress();
            _token.transferFrom(msg.sender, recipients[i], amounts[i]);
        }
    }
}