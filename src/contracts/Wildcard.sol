//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract Wildcard {

    // Max withdraw fee 2%
    uint256 constant public MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 constant public ONE_HUNDRED_PERCENT = 10_000;
    
    /// @notice El constructor del contrato debe establecer los siguientes parametros
    /// @param _name Es el nombre del token
    /// @param _symbol Es el simbolo
    /// @param _tokenURI Es el tokenURI
    /// @param _bettingContract Es el address del contrato BettingContract
    constructor(string memory _name, string memory _symbol, string memory _tokenURI, address _bettingContract) {

    }
}