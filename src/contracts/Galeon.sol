//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;


contract Galeon{

    // Max withdraw fee 2%
    uint256 constant public MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 constant public ONE_HUNDRED_PERCENT = 10_000;
    
    mapping(address _owner => uint256) public balanceOf;

    /// @notice El constructor del contrato debe establecer los siguientes parametros
    /// @dev Establecer los decimales del token a 18
    /// @param _name Es el nombre del token
    /// @param _symbol Es el simbolo
    /// @param _ownersContract Es el address del contrato OwnersContract
    constructor(string memory _name, string memory _symbol, address _ownersContract)  { 

    }

}

