// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IBetCertificate.sol";
import "src/interfaces/IERC721TokenReceiver.sol";

contract BetCertificate is IBetCertificate {
    string public name;
    string public symbol;
    string public tokenURI;
    uint256 public totalSupply;
    address public bettingContract;

    uint256 private _currentTokenID;
    mapping(address => uint256) public balances;
    mapping(uint256 => address) private _owner;
    mapping(uint256 => address) public allowance;
    mapping(address => mapping(address => bool)) public operator;
    mapping(uint256 => BetMetadata) public betMetadata;

    event Transfer(address indexed _from, address indexed _to, uint256 _tokenId);
    event Approval(address indexed _owner, address indexed _approved, uint256 _tokenId);

    constructor(string memory _name, string memory _symbol, string memory _tokenURI, address _bettingContract) {
        name = _name;
        symbol = _symbol;
        tokenURI = _tokenURI;
        bettingContract = _bettingContract;
    }

    function ownerOf(uint256 _tokenId) public view returns (address) {
        address owner = _owner[_tokenId];
        return owner;
    }

    function mint(address _to, uint256 _amount, uint256 _epoch, EpochResult _result
    ) external override returns (uint256) {
        require(_to != address(0), "Invalid_to");
        require(_amount > 0, "Invalid_amount");
        require(msg.sender == bettingContract, "Only_Betting_Contract");
        require(_result != EpochResult.Pending, "Bet_not_resolved");

        _currentTokenID++;
        uint256 newTokenId = _currentTokenID;
        totalSupply++;

        balances[_to] += 1;
        _owner[newTokenId] = _to;

        betMetadata[newTokenId] = BetMetadata({
            epoch: _epoch,
            amount: _amount,
            result: _result
        });

        if (isAContract(_to)) {
            require(
                IERC721TokenReceiver(_to).onERC721Received(address(0), _to, newTokenId, "") == bytes4(keccak256("onERC721Received(address,address,uint256,bytes)")),
                "Invalid_contract"
            );
        }

        emit Transfer(address(0), _to, newTokenId);

        return newTokenId;
    }

    function transfer(address _to, uint256 _tokenId) public {
        address owner = ownerOf(_tokenId);

        balances[owner] -= 1;
        balances[_to] += 1;
        _owner[_tokenId] = _to;

        emit Transfer(owner, _to, _tokenId);
    }

    function approve(address _approved, uint256 _tokenId) external override {
        address owner = ownerOf(_tokenId);
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        require(msg.sender == owner || operator[owner][msg.sender], "Not_authorized");

        allowance[_tokenId] = _approved;
        emit Approval(owner, _approved, _tokenId);
    }

    function setApprovalForAll(address _operator, bool _approved) external override {
        require(_operator != address(0), "Invalid_Operator");
        operator[msg.sender][_operator] = _approved;
    }

    function burn(uint256 _tokenId) external override {
        require(msg.sender == bettingContract, "Only_Betting_Contract");
        address owner = ownerOf(_tokenId);
        require(owner != address(0), "Invalid_tokenId");
        require(betMetadata[_tokenId].result != EpochResult.Pending, "Bet_not_resolved");

        balances[owner] -= 1;
        totalSupply--;
        delete _owner[_tokenId];
        delete betMetadata[_tokenId];

        emit Transfer(owner, address(0), _tokenId);
    }

    function currentTokenID() external view override returns (uint256) {
        return _currentTokenID;
    }

    function balanceOf(address _owner) external view override returns (uint256) {
        return balances[_owner];
    }

    function getBetMetadata(uint256 _tokenId) external view override returns (BetMetadata memory) {
        return betMetadata[_tokenId];
    }

    function safeTransfer(address _to, uint256 _tokenId) external override {
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        require(_to != address(0), "Invalid_address");
        require(ownerOf(_tokenId) == msg.sender, "Not_the_owner");

        transfer(_to, _tokenId);

        if (isAContract(_to)) {
            require(
                IERC721TokenReceiver(_to).onERC721Received(msg.sender, _to, _tokenId, "") == bytes4(keccak256("onERC721Received(address,address,uint256,bytes)")),
                "Invalid_contract"
            );
        }

        emit Transfer(msg.sender, _to, _tokenId);
    }
   
    function safeTransferFrom(address _from, address _to, uint256 _tokenId) external override {
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        require(_to != address(0), "Invalid_address");
        require(ownerOf(_tokenId) == _from, "Not_the_owner");
        require(allowance[_tokenId] == msg.sender || msg.sender == _from || operator[_from][msg.sender], "Not_authorized");

        transfer(_to, _tokenId);

        if (isAContract(_to)) {
            require(
                IERC721TokenReceiver(_to).onERC721Received(_from, _to, _tokenId, "") == bytes4(keccak256("onERC721Received(address,address,uint256,bytes)")),
                "Invalid_contract"
            );
        }

        emit Transfer(_from, _to, _tokenId);
    }

    function isAContract(address _addr) internal view returns (bool) {
        uint32 size;
        assembly {
            size := extcodesize(_addr)
        }
        return size > 0;
    }
}
