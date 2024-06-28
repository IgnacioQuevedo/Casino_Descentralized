pragma solidity 0.8.24;

import "src/interfaces/IOwnersContract.sol";

contract OwnersContract is IOwnersContract {
    address public bettingContract;
    address public galeonContract;
    uint256 public ownersCount;

    mapping(uint256 => address) public ownersList;
    mapping(address => Owner) public ownerMetadata;

    constructor(address _bettingContract, address _galeonContract) {
        require(_bettingContract != address(0), "Invalid_betting_address");
        require(_galeonContract != address(0), "Invalid_galeon_address");

        bettingContract = _bettingContract;
        galeonContract = _galeonContract;

        Owner memory ownerMetada = Owner(true, 0, 0, 0);
        ownerMetadata[msg.sender] = ownerMetada;
        ownersList[0] = msg.sender;
        ownersCount = 1;
    }

    function isOwner(address _owner) public view returns (bool) {
        return ownerMetadata[_owner].isOwner;
    }

    function getOwner(address _owner) external view returns (Owner memory _ownerMetadata) {
        return ownerMetadata[_owner];
    }

    /// @dev Actualizar los saldos de Galeones y ETH a retirar de todos los owners antes de agregar al owner
    function addOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(!isOwner(_owner), "Already_an_owner");

        //Need to implement the logic to update the balances of all the owners

        ownersCount += 1;
        Owner memory ownerMetada = Owner(true, ownersCount - 1, 0, 0);
        ownerMetadata[_owner] = ownerMetada;
        ownersList[ownersCount - 1] = _owner;
    }

    /// @notice Permite elimina un owner del protocolo
    /// @dev Si _owner tiene saldo de Galeones o ETH pendientes de retiro, solo marque al owner como no owner
    /// @dev Si _owner no tiene saldo de Galeones o ETH pendientes de retiro, elimine al owner de las dos listas dispuestas en el state del contrato
    /// @dev Actualizar los saldos de Galeones y ETH a retirar de todos los owners antes de eliminar al owner
    /// @param _owner La dirección del owner a eliminar
    function removeOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(isOwner(_owner), "Not_an_owner");

        //Need to implement the logic to update the balances of all the owners
        ownerMetadata[_owner].isOwner = false;
        ownersCount -= 1;

        if (ownerMetadata[_owner].galeonsToClaim == 0 && ownerMetadata[_owner].ethToClaim == 0) {
            delete ownersList[ownerMetadata[_owner].ownerIndex];
            delete ownerMetadata[_owner];
        }
    }

    /// @notice Establece el address del contrato de apuestas
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si la dirección _bettingContract es cero, con "Invalid_address"
    /// @dev Revertir si la dirección _bettingContract no es un contrato, con "Invalid_contract"
    /// @param _bettingContract La dirección del contrato de apuestas
    function setBettingContract(address _bettingContract) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(_bettingContract != address(0), "Invalid_address"); //We need to check if the address is a contract, not this.

        bettingContract = _bettingContract;
    }

    /// @notice Establece el address del contrato Galeon
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si la dirección _galeonContract es cero, con "Invalid_address"
    /// @dev Revertir si la dirección _galeonContract no es un contrato, con "Invalid_contract"
    /// @param _galeonContract La dirección del contrato de apuestas
    function setGaleonContract(address _galeonContract) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(_galeonContract != address(0), "Invalid_address"); //This is not ok, we need to check if the address is a contract

        galeonContract = _galeonContract;
    }

    /// @notice Permite a los owners reclamar los Galeones que se han acumulado en el contrato de apuestas
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si el contrato de apuestas no ha sido establecido, con "Betting_contract_not_set"
    /// @dev Revertir si el contrato de Galeon no ha sido establecido, con "Galeon_contract_not_set"
    /// @dev Controlar que el balance de Galeones del contrato despues de recibir los tokens sea igual
    /// al saldo antes de la transferencia mas los tokens recibidos, de lo contrario revertir con "Invalid_balance_after_claim"
    /// @dev Una vez recibida la transferencia de Galeones, dividir el monto entre los owners y sumar el monto particular de cada uno
    function claimGaleons() external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(bettingContract != address(0), "Betting_contract_not_set");
        require(galeonContract != address(0), "Galeon_contract_not_set");

        // Logic to claim Galeons
    }

    /// @notice Permite a los owners reclamar los ETH que se han acumulado en el contrato Galeon al redimir tokens
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si el contrato Galeon no ha sido establecido, con "Galeon_contract_not_set"
    /// @dev Controlar que el balance de ETH del contrato despues de recibir los tokens sea igual
    /// al saldo antes de la transferencia mas los ETH recibidos, de lo contrario revertir con "Invalid_balance_after_claim"
    /// @dev Una vez recibida la transferencia de ETH, dividir el monto entre los owners y sumar el monto particular de cada uno
    function claimEth() external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(galeonContract != address(0), "Galeon_contract_not_set");

        // Logic to claim ETH
    }

    /// @notice Permite a cada owner retirar los Galeones acumulados en su cuenta
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si el owner no tiene suficientes Galeones para retirar, con "Insufficient_balance"
    /// @param _amount La cantidad de Galeones a retirar
    function withdrawGaleons(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");

        // Logic to withdraw Galeons
    }

    /// @notice Permite a cada owner retirar los ETH acumulados en su cuenta
    /// @dev Solo un owner actual puede llamar a esta función, de lo contrario revertir con "Not_an_owner"
    /// @dev Revertir si el owner no tiene suficientes ETH para retirar, con "Insufficient_balance"
    /// @param _amount La cantidad de ETH a retirar
    function withdrawEth(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");

        // Logic to withdraw ETH
    }

    // Auxiliar function for testing purposes
    function updateBalances(address _owner, uint256 _galeonsToClaim, uint256 _ethToClaim) external {
        require(isOwner(msg.sender), "Not_an_owner");
        ownerMetadata[_owner].galeonsToClaim = _galeonsToClaim;
        ownerMetadata[_owner].ethToClaim = _ethToClaim;
    }
}
