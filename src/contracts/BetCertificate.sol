// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IBetCertificate.sol";

contract BetCertificate is IBetCertificate {
    string public name;
    string public symbol;
    string public tokenURI;
    uint256 public totalSupply;
    address public bettingContract;

    uint256 private _currentTokenID;
    mapping(address => uint256) public balances;
    mapping(uint256 => address) private _owners;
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
        address owner = _owners[_tokenId];
        require(owner != address(0), "Invalid token ID");
        return owner;
    }

    function mint(
        address _to,
        uint256 _amount,
        uint256 _epoch,
        EpochResult _result
    ) external override returns (uint256) {
        require(msg.sender == bettingContract, "Only betting contract can mint");
        require(_to != address(0), "Invalid address");
        require(_amount > 0, "Invalid amount");
        require(_result != EpochResult.Pending, "Bet not resolved");

        _currentTokenID++;
        uint256 newTokenId = _currentTokenID;
        totalSupply++;

        balances[_to] += 1;
        _owners[newTokenId] = _to;

        betMetadata[newTokenId] = BetMetadata({
            epoch: _epoch,
            amount: _amount,
            result: _result
        });

        emit Transfer(address(0), _to, newTokenId);

        return newTokenId;
    }

    function transfer(address _to, uint256 _tokenId) public {
        address owner = ownerOf(_tokenId);
        require(owner == msg.sender, "Caller is not the owner");
        require(_to != address(0), "Invalid address");

        balances[owner] -= 1;
        balances[_to] += 1;
        _owners[_tokenId] = _to;

        emit Transfer(owner, _to, _tokenId);
    }

    function approve(address _approved, uint256 _tokenId) external override {
        address owner = ownerOf(_tokenId);
        require(msg.sender == owner || operator[owner][msg.sender], "Not authorized");
        require(_tokenId <= _currentTokenID, "Invalid token ID");

        allowance[_tokenId] = _approved;
        emit Approval(owner, _approved, _tokenId);
    }

    function setApprovalForAll(address _operator, bool _approved) external override {
        require(_operator != address(0), "Invalid operator");
        operator[msg.sender][_operator] = _approved;
    }

    function burn(uint256 _tokenId) external override {
        require(msg.sender == bettingContract, "Only betting contract can burn");
        address owner = ownerOf(_tokenId);
        require(owner != address(0), "Invalid token ID");

        balances[owner] -= 1;
        totalSupply--;
        delete _owners[_tokenId];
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
        transfer(_to, _tokenId);
    }

    function safeTransferFrom(address _from, address _to, uint256 _tokenId) external override {
        require(ownerOf(_tokenId) == _from, "Caller is not the owner");
        require(msg.sender == _from || msg.sender == allowance[_tokenId] || operator[_from][msg.sender], "Not authorized");
        transfer(_to, _tokenId);
    }
}
