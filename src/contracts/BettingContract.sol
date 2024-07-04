//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IBet.sol";

contract BettingContract is IBet{

    // Max comission fee 7%
    uint256 constant public MAX_COMISSION_FEE = 700;
    // Constante for 100%a
    uint256 constant public ONE_HUNDRED_PERCENT = 10_000;

    /// @notice Devuelve los metadatos de un periodo de apuestas (struct Epoch)
    /// @dev _epochStartTimeStamp El timestamp de inicio del periodo de apuestas
    /// @dev _epochMetadata Los metadatos del periodo de apuestas (struct Epoch)
    mapping(uint256 _epochStartTimeStamp => Epoch _epochMetadata) public epoch;

    /// @notice El constructor del contrato debe establecer los siguientes parametros
    /// @dev Revertir si `_commissionFee` es cero o mayor a `MAX_COMISSION_FEE` con "Invalid_commissionFee"
    /// @param _commissionFee El porcentaje de comision a cobrar sobre el bounty total de cada periodo de apuesta (epoch)
    /// @param _ownersContract La dirección del contrato OwnersContract
    constructor(uint256 _commissionFee, address _ownersContract) {

    }

    function claimGaleons() external {
        // Implement
    }
}