//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IGaleon.sol";


contract Galeon is IGaleon {

    // Max withdraw fee 2%
    uint256 constant public MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 constant public ONE_HUNDRED_PERCENT = 10_000;
    
  

    //State Variables

    string public name;
    string public symbol;
    uint256 public decimals;
    uint256 public totalSupply;
    address public ownerContract;
    uint256 public maxSupply;



    /// @notice El constructor del contrato debe establecer los siguientes parametros
    /// @dev Establecer los decimales del token a 18
    /// @param _name Es el nombre del token
    /// @param _symbol Es el simbolo
    /// @param _ownersContract Es el address del contrato OwnersContract
    constructor(string memory _name, string memory _symbol, address _ownersContract) 
    {
        name = _name;
        symbol = _symbol;
        decimals = 18;
        ownerContract = _ownersContract;
    
    }


}