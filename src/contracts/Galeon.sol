//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IGaleon.sol";

contract Galeon is IGaleon {
    // Max withdraw fee 2%
    uint256 public constant MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 public constant ONE_HUNDRED_PERCENT = 10_000;

    /// @notice El constructor del contrato debe establecer los siguientes parametros
    /// @dev Establecer los decimales del token a 18
    /// @param _name Es el nombre del token
    /// @param _symbol Es el simbolo
    /// @param _ownersContract Es el address del contrato OwnersContract
    constructor(
        string memory _name,
        string memory _symbol,
        address _ownersContract
    ) {
        require(bytes(_name).length > 0, "Token name must not be empty");
        require(
            bytes(_symbol).length > 2,
            "Token Symbol must be greater than 2 characters"
        );
        require(
            _ownersContract != address(0),
            "Address of owner contract must be correct"
        );

        name = _name;
        symbol = _symbol;
        decimals = 18;
        owner = msg.sender;
    }

    // State Variables

    address public owner;
    string public name;
    string public symbol;
    uint256 public decimals;
    uint256 public totalSupply;
    uint256 public mintPrice;
    uint256 public withrawFee;
    uint256 public withrawFeesAmount;

    mapping(address _owner => uint256) public balanceOf;
    mapping(address _owner => mapping(address _spender => uint256 amount))
        public allowance;

    /// @notice Transfiere la cantidad `_value` de tokens a la dirección `_to`
    /// @dev En caso de éxito debe activar el evento `Transfer`.
    /// @dev Revertir si `_to` es la dirección cero. Mensaje: "Invalid_address"
    /// @dev Revertir si `_value` es cero. Mensaje: "Invalid_value"
    /// @dev Revertir si `_to` es la misma address que la dirección del remitente. Mensaje: "Invalid_recipient"
    /// @dev Revertir si la dirección del remitente tiene un saldo insuficiente. Mensaje: "Insufficient_balance"
    /// @param _to Es la dirección del destinatario de la transferencia de tokens.
    /// @param _value Es la cantidad de tokens a transferir

    function transfer(address _to, uint256 _value) external {
        balanceOf[_to] += _value;
        balanceOf[msg.sender] -= _value;

        emit Transfer(msg.sender, _to, _value);

    }

    /// @notice Emite una nueva cantidad de Galeones a cambio de una cantidad de ethers segun mintPrice
    /// @dev Revertir si msg.value no es suficiente para pagar la cantidad solicitada de tokens. Mensaje: "Insufficient_value"
    /// @dev Emitir el evento `Transfer` con el parámetro `_from` establecido como la dirección cero.
    /// @dev Si msg.value excede el monto a pagar, devuelve la diferencia al remitente.
    /// @dev Revertir si el mintPrice aún es cero. Mensaje: "Invalid_mint_price"
    /// @param _amount Es la cantidad de Galeones (tokens) a acuñar

    function mint(uint256 _amount) external payable {
        uint256 totalCost = mintPrice * _amount;

        totalSupply += _amount;
        balanceOf[msg.sender] += _amount;

        emit Transfer(address(0), msg.sender, _amount);

        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }
    }

    event Transfer(address indexed from, address indexed to, uint256 value);

    /// @notice Transfiere la cantidad `_value` de tokens desde la dirección `_from` a la dirección `_to`
    /// @dev En caso de éxito debe activar el evento `Transfer`.
    /// @dev Revertir si `_from` es la dirección cero. Mensaje: "Invalid_address"
    /// @dev Revertir si `_to` es la dirección cero. Mensaje: "Invalid_address"
    /// @dev Revertir si `_to` es la misma address que la dirección del remitente. Mensaje: "Invalid_recipient"
    /// @dev Revertir si `_value` es cero. Mensaje: "Invalid_value"
    /// @dev Revertir si la dirección del remitente tiene un saldo insuficiente. Mensaje: "Insufficient_balance"
    /// @dev Revertir si `msg.sender` no es el propietario actual o una dirección autorizada con permiso para gastar
    /// el saldo de la cuenta '_from' Mensaje: "Insufficient_allowance"
    /// @param _from Es la dirección que transferirá los tokens
    /// @param _to Es la dirección a la que se transferirán los tokens
    /// @param _value Es la cantidad a transferir
    function transferFrom(
        address _from,
        address _to,
        uint256 _value
    ) external {}

    /// @notice Autoriza a `_spender` a retirar varias veces del saldo del remitente, hasta la cantidad `_value`
    /// @dev Si esta función se llama varias veces, sobrescribe la asignación actual con `_value`
    /// @dev En caso de éxito debe activar el evento `Approval`.
    /// @dev Revertir si `_spender` es la dirección cero. Mensaje: "Invalid_address"
    /// @dev Revertir si `_value` excede el saldo del remitente. Mensaje: "Insufficient_balance"
    /// @param _spender Es la dirección de la cuenta autorizada
    /// @param _value Es la cantidad de asignación.
    function approve(address _spender, uint256 _value) external {}

    /// @notice Canjear una cantidad específica de tokens a cambio de una cantidad equivalente de ethers que son entregados al usuario
    /// @dev Revertir si el remitente no tiene saldo de Galeones. Mensaje: "Zero_balance"
    /// @dev Revertir si la dirección del remitente tiene un saldo insuficiente. Mensaje: "Insufficient_balance"
    /// @dev Si `_amount` es cero, canjear todo el saldo.
    /// @dev Emitir el evento `Transfer` con el parámetro `_to` establecido como la dirección cero.
    /// @dev Los Galeones canjeados deben ser quemados.
    /// @dev Debe cobrar las comisiones correspondientes al canjear tokens.
    /// @param _amount Es la cantidad de tokens a canjear
    /// @dev Cada vez que un token es redeemido se debe cobrar una comision en base al `withrawFee` que se acumula en este monto
    /// @dev En cada operacion de redeem compute el monto de la comision a cobrar de la siguiente manera y sumelo al monto acumulado:
    /// (_amount * withrawFee) / ONE_HUNDRED_PERCENT

    function redeem(uint256 _amount) external {}

    /// @dev Establece el precio de acuñación
    /// @dev Este método debe poder ser llamado solo por alguno de los propietarios del protocolo, de lo contrario revertir con el mensaje
    /// "Not_authorized"
    /// @dev Revertir si `_mintPrice` es cero. Mensaje: "Invalid_mint_price"
    /// @param _mintPrice Es el nuevo precio de acuñación

    function setMintPrice(uint256 _mintPrice) external {
        require(_mintPrice > 0, "Invalid_mint_price");
        require(msg.sender == owner, "Not_authorized");
        mintPrice = _mintPrice;
    }

    /// @dev Establece el porcentaje de comision cobrado al redeemir tokens
    /// @dev Este método debe poder ser llamado solo por alguno de los propietarios del protocolo, de lo contrario revertir con el mensaje
    /// "Not_authorized"
    /// @dev Revertir si `_fee` es cero o superior al maximo porcentaje de comision posible. Mensaje: "Invalid_mint_price"
    /// @dev El maximo porcentaje de comision posible debe ser definido en una constante con el nombre `MAX_WITHDRAW_FEE` y con el valor
    /// 200. Se sugiere definir tambien una constante llamada `ONE_HUNDRED_PERCENT` con el valor `10_000` que representa el 100%.
    /// @param _fee Es la nueva comision de retiro
    function setWithrawFee(uint256 _fee) external {}

    /// @notice Permite a los propietarios del protocolo retirar la comision acumulada por el cobro de comisiones al redeemir tokens
    /// @dev Este método debe poder ser llamado solo por `OwnersContract`. En caso contrario revertir con el mensaje "Not_authorized"
    /// @dev Revertir si el monto acumulado de comisiones es cero. Mensaje: "No_fees_to_withdraw"
    /// @dev Revertir si el contrato no tiene el balance suficiente para entregar el monto  acumulado de comisiones. Mensaje: "Insufficient_balance"
    /// @dev La funcion debe transferir el monto acumulado de comisiones a la direccion `OwnersContract`.
    /// @return _feeAmount Es el monto efectivamente transferido a `OwnersContract`.
    function withdrawFeeAmount() external returns (uint256 _feeAmount) {}

    // Auxiliary functions to be used in tests:

    // Function to being possible to set an amount of allowance to a user.
    function setAllowance(
        address _owner,
        address _spender,
        uint256 _amount
    ) external {
        allowance[_owner][_spender] = _amount;
    }
}
