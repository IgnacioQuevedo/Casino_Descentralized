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
    uint256 public ethsClaimed;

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

    function getOwner( address _owner) external view returns (Owner memory _ownerMetadata) {
        return ownerMetadata[_owner];
    }

    function addOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(!isOwner(_owner), "Already_an_owner");

        ownersCount += 1;

        Owner memory ownerMetada = Owner(
            true,
            ownersCount - 1,
            0,
            0
        );
        ownerMetadata[_owner] = ownerMetada;
        ownersList[ownerMetada.ownerIndex] = _owner;
    }

    function removeOwner(address _owner) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(isOwner(_owner), "Not_an_owner");

        if (ownerMetadata[_owner].galeonsToClaim > 0 || ownerMetadata[_owner].ethToClaim > 0) 
        {
            ownerMetadata[_owner].isOwner = false;
        } 
        else {
            ownersCount -= 1;
            delete ownersList[ownerMetadata[_owner].ownerIndex];
            delete ownerMetadata[_owner];
        }
    }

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

    function setGaleonContract(address _galeonContract) external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(_galeonContract != address(0), "Invalid_address");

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

    function claimGaleons() external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(bettingContract != address(0), "Betting_contract_not_set");
        require(galeonContract != address(0), "Galeon_contract_not_set");

        uint256 balanceBeforeTx = galeonsClaimed;
        uint256 tokensReceived = BettingContract(bettingContract).claimGaleons();

        galeonsClaimed += tokensReceived;

        require(
            galeonsClaimed == balanceBeforeTx + tokensReceived,
            "Invalid_balance_after_claim"
        );

        uint256 share = tokensReceived / ownersCount;

        address owner = address(0);
        for (uint256 i = 0; i < ownersCount; i++) {
            owner = ownersList[i];
            ownerMetadata[owner].galeonsToClaim += share;
        }
    }

    function claimEth() external {
        require(isOwner(msg.sender), "Not_an_owner");
        require(galeonContract != address(0), "Galeon_contract_not_set");

        uint256 balanceBeforeTx = ethsClaimed;
        uint256 ethereumsReceived = Galeon(galeonContract).withdrawFeeAmount();
        ethsClaimed += ethereumsReceived;
        require(
            ethsClaimed == balanceBeforeTx + ethereumsReceived,
            "Invalid_balance_after_claim"
        );

        uint256 share = ethsClaimed / ownersCount;
        address owner = address(0);

        for (uint256 i = 0; i < ownersCount; i++) {
            owner = ownersList[i];
            ownerMetadata[owner].ethToClaim += share;
        }
    }

    function withdrawGaleons(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");

        uint256 galeonsToClaim = ownerMetadata[msg.sender].galeonsToClaim;
        require(galeonsToClaim >= _amount, "Insufficient_balance");

        ownerMetadata[msg.sender].galeonsToClaim -= _amount;
        galeonsClaimed -= _amount;

        Galeon(galeonContract).transfer(msg.sender, _amount);
    }

    function withdrawEth(uint256 _amount) external {
        require(isOwner(msg.sender), "Not_an_owner");

        uint256 ethToClaim = ownerMetadata[msg.sender].ethToClaim;
        require(ethToClaim >= _amount, "Insufficient_balance");

        ownerMetadata[msg.sender].ethToClaim -= _amount;

        ethsClaimed -= _amount;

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

    function addOwner(address _owner) external {
        owners[_owner] = true;
    }

}
