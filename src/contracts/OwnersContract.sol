pragma solidity 0.8.24;

import "src/interfaces/IOwnersContract.sol";
import "src/contracts/BettingContract.sol";
import "src/contracts/Galeon.sol";
import "src/interfaces/IERC721TokenReceiver.sol";

contract OwnersContract is IOwnersContract {
    address public bettingContract;
    address public galeonContract;
    uint256 public ownersCount;
    uint256 public galeonsClaimed;
    uint256 public ethClaimed;

    mapping(uint256 => address) public ownersList;
    mapping(address => Owner) public ownerMetadata;

    constructor() {
        Owner memory ownerMetada = Owner(true, 0, 0, 0);
        ownerMetadata[msg.sender] = ownerMetada;
        ownersList[0] = msg.sender;
        ownersCount = 1;
    }

    function isOwner(address _owner) public view returns (bool) {
        return ownerMetadata[_owner].isOwner;
    }

    function getOwner(
        address _owner
    ) external view returns (Owner memory _ownerMetadata) {
        return ownerMetadata[_owner];
    }

    /// @dev Actualizar los saldos de Galeones y ETH a retirar de todos los owners antes de agregar al owner
    function addOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(!isOwner(_owner), "Already_an_owner");

        ownersCount += 1;

        uint256 galeonShare = galeonsClaimed / ownersCount;
        uint256 ethShare = ethsClaimed / ownersCount;

        foreach(address owner in ownersList)
        {
            ownerMetadata[owner].galeonsToClaim = galeonShare;
            ownerMetadata[owner].ethToClaim = ethShare;
        }

        Owner memory ownerMetada = Owner(true, ownersCount - 1, galeonShare, ethShare);
        ownerMetadata[_owner] = ownerMetada;
        ownersList[ownersCount - 1] = _owner;
    }

    /// @dev Actualizar los saldos de Galeones y ETH a retirar de todos los owners antes de eliminar al owner
    function removeOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(isOwner(_owner), "Not_an_owner");

        if(ownerMetadata[_owner].galeonsToClaim > 0 || ownerMetadata[_owner].ethToClaim > 0){
            ownerMetadata[_owner].isOwner = false;
        }
        else{
            ownersCount -= 1;

            uint256 galeonShare = galeonsClaimed / ownersCount;
            uint256 ethShare = ethsClaimed / ownersCount;

            foreach(address owner in ownersList){
                if(owner == _owner){
                    continue;
                }
                ownerMetadata[owner].galeonsToClaim = galeonShare;
                ownerMetadata[owner].ethToClaim = ethShare;
            }

            ownerMetadata[_owner].isOwner = false;
            
            delete ownersList[ownerMetadata[_owner].ownerIndex];
            delete ownerMetadata[_owner];
        }

    }
    /// @notice Establece el address del contrato de apuestas
    function setBettingContract(address _bettingContract) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(_bettingContract != address(0), "Invalid_address");

        if (_bettingContract.code.length > 0) {
            bytes4 retval = IERC721TokenReceiver(_bettingContract)
                .onERC721Received(msg.sender, msg.sender, 0, "");

            require(
                retval == IERC721TokenReceiver.onERC721Received.selector,
                "Invalid_contract"
            );
        }
        bettingContract = _bettingContract;
    }

    /// @notice Establece el address del contrato Galeon
    function setGaleonContract(address _galeonContract) external {
        require(isOwner(msg.sender), "Not_an_owner");

        if (_galeonContract.code.length > 0) {
            bytes4 retval = IERC721TokenReceiver(_galeonContract)
                .onERC721Received(msg.sender, msg.sender, 0, "");

            require(
                retval == IERC721TokenReceiver.onERC721Received.selector,
                "Invalid_contract"
            );
        }

        galeonContract = _galeonContract;
    }

    /// @notice Permite a los owners reclamar los Galeones que se han acumulado en el contrato de apuestas
    /// @dev Controlar que el balance de Galeones del contrato despues de recibir los tokens sea igual
    /// al saldo antes de la transferencia mas los tokens recibidos, de lo contrario revertir con "Invalid_balance_after_claim"
    /// @dev Una vez recibida la transferencia de Galeones, dividir el monto entre los owners y sumar el monto particular de cada uno
    function claimGaleons() external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(bettingContract != address(0), "Betting_contract_not_set");
        require(galeonContract != address(0), "Galeon_contract_not_set");

        uint256 initialBalance = galeonsClaimed;
        uint256 amountClaimed = BettingContract(bettingContract).claimGaleons();

        galeonsClaimed += amountClaimed;

        require(galeonsClaimed == amountClaimed + initialBalance, "Invalid_balance_after_claim");

        uint256 share = amountClaimed / ownersCount;

        foreach(address owner in ownersList) {
            ownerMetadata[owner].galeonsToClaim += share;
        }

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
    /// @param _amount La cantidad de Galeones a retirar
    function withdrawGaleons(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");
        uint256 galeonsToClaim = ownerMetadata[msg.sender].galeonsToClaim;
        require(galeonsToClaim >= _amount, "Insufficient_balance");

        ownerMetadata[msg.sender].galeonsToClaim -= _amount;
        Galeon(galeonContract).transfer(msg.sender, _amount);
    }

    /// @notice Permite a cada owner retirar los ETH acumulados en su cuenta
    function withdrawEth(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");

        uint256 ethToClaim = ownerMetadata[msg.sender].ethToClaim;
        require(ethToClaim >= _amount, "Insufficient_balance");
        ownerMetadata[msg.sender].ethToClaim -= _amount;

        payable(msg.sender).transfer(_amount);
    }

    // Auxiliar function for testing purposes
    function updateBalances(
        address _owner,
        uint256 _galeonsToClaim,
        uint256 _ethToClaim
    ) external {
        require(isOwner(msg.sender), "Not_an_owner");
        ownerMetadata[_owner].galeonsToClaim = _galeonsToClaim;
        ownerMetadata[_owner].ethToClaim = _ethToClaim;
    }
}
