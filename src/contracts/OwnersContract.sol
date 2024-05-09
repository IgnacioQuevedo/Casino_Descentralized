//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract OwnersContract {

    // Max withdraw fee 2%
    uint256 constant public MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 constant public ONE_HUNDRED_PERCENT = 10_000;
    
    /// @notice El constructor del contrato
    /// @dev Establecer al sender como el primer dueño del protocolo
    constructor() {

    }
}