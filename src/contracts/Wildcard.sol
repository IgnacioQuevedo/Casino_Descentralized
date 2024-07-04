//SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IWildcard.sol";
import "../interfaces/IERC721TokenReceiver.sol";
import "../contracts/BettingContract.sol";
import "../interfaces/IBet.sol";	

contract Wildcard is IWildcard {
    // Max withdraw fee 2%
    uint256 public constant MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 public constant ONE_HUNDRED_PERCENT = 10_000;

    string public name;
    string public symbol;
    string public tokenURI;
    uint256 public totalSupply;
    address public bettingContract;

    uint256 private _currentTokenID;
    mapping(address => uint256) public balances;
    mapping(uint256 => address) private _owners;
    mapping(uint256 => address) public allowed;
    mapping(uint256 => address) private _tokenApprovals;
    mapping(WildcardType => uint256) private _mintPrice;
    mapping(address => mapping(address => bool)) public operator;
    mapping(uint256 => WildcardMetadata) public wildcardMetadata;

    event Transfer(
        address indexed _from,
        address indexed _to,
        uint256 _tokenId
    );
    event Approval(
        address indexed _owner,
        address indexed _approved,
        uint256 _tokenId
    );

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _tokenURI,
        address _bettingContract
    ) {
        name = _name;
        symbol = _symbol;
        tokenURI = _tokenURI;
        bettingContract = _bettingContract;
    }

    function balanceOf(
        address _owner
    ) external view override returns (uint256) {
        return balances[_owner];
    }

    function ownerOf(uint256 _tokenId) public view returns (address) {
        address owner = _owners[_tokenId];
        return owner;
    }

    function getMetadata(
        uint256 _tokenId
    ) external view override returns (WildcardMetadata memory) {
        return wildcardMetadata[_tokenId];
    }

    function mintPrice(
        WildcardType _WildcardType
    ) external view override returns (uint256) {
        return _mintPrice[_WildcardType];
    }

    function setMintPrice(
        WildcardType _WildcardType,
        uint256 _mintprice
    ) external override {
        require(msg.sender == bettingContract, "Only_Betting_Contract");
        require(
            _WildcardType == WildcardType.DayBefore ||
                _WildcardType == WildcardType.doubleSpending,
            "Invalid_WildcardType"
        );
        require(_mintprice > 0, "Invalid_mintprice");

        _mintPrice[_WildcardType] = _mintprice;
    }

    function safeTransfer(address _to, uint256 _tokenId) external override {
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        require(_to != address(0), "Invalid_address");
        require(ownerOf(_tokenId) == msg.sender, "Not_the_owner");

        transfer(_to, _tokenId);

        if (isAContract(_to)) {
            IERC721TokenReceiver toContract = IERC721TokenReceiver(_to);
            bytes4 returnValue = toContract.onERC721Received(
                msg.sender,
                msg.sender,
                _tokenId,
                bytes("")
            );
            require(
                returnValue ==
                    bytes4(
                        keccak256(
                            "onERC721Received(address,address,uint256,bytes)"
                        )
                    ),
                "Invalid_contract"
            );
        }

        emit Transfer(msg.sender, _to, _tokenId);
    }

    function safeTransferFrom(
        address _from,
        address _to,
        uint256 _tokenId
    ) external override {
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        require(_to != address(0), "Invalid_address");
        require(ownerOf(_tokenId) == _from, "Not_the_owner");
        require(
            _from == msg.sender ||
                operator[_from][msg.sender] ||
                allowed[_tokenId] == msg.sender,
            "Not_authorized"
        );

        transfer(_to, _tokenId);

        if (isAContract(_to)) {
            IERC721TokenReceiver toContract = IERC721TokenReceiver(_to);
            bytes4 returnValue = toContract.onERC721Received(
                msg.sender,
                _from,
                _tokenId,
                bytes("")
            );
            require(
                returnValue ==
                    bytes4(
                        keccak256(
                            "onERC721Received(address,address,uint256,bytes)"
                        )
                    ),
                "Invalid_contract"
            );
        }

        emit Transfer(_from, _to, _tokenId);
    }

    function isAContract(address _to) private view returns (bool) {
        uint32 codeSize = 0;
        assembly {
            codeSize := extcodesize(_to)
        }
        return codeSize != 0;
    }

    function approve(address _approved, uint256 _tokenId) external override {
        require(_tokenId <= _currentTokenID, "Invalid_tokenId");
        address owner = ownerOf(_tokenId);
        require(
            owner == msg.sender ||
                operator[owner][msg.sender] ||
                allowed[_tokenId] == msg.sender,
            "Not_authorized"
        );

        allowed[_tokenId] = _approved;

        emit Approval(owner, _approved, _tokenId);
    }

    function setApprovalForAll(
        address _operator,
        bool _approved
    ) external override {
        require(_operator != address(0), "Invalid_Operator");

        operator[msg.sender][_operator] = _approved;
    }

    function mint(
        address _to,
        uint256 _betId,
        WildcardType _wildcardType
    ) external override {
        require(_to != address(0), "Invalid_to");
        require(_betId > 0, "Invalid_amount");
        require(msg.sender == bettingContract, "Only_Betting_Contract");

        _currentTokenID++;
        totalSupply++;
        balances[_to] += 1;
        _owners[_currentTokenID] = _to;

        wildcardMetadata[_currentTokenID] = WildcardMetadata({
            betId: _betId,
            wildcardType: _wildcardType
        });

        emit Transfer(address(0), _to, _currentTokenID);

        if (_to.code.length > 0) {
            bytes4 retval = IERC721TokenReceiver(_to).onERC721Received(
                msg.sender,
                address(0),
                _currentTokenID,
                ""
            );

            require(
                retval == IERC721TokenReceiver.onERC721Received.selector,
                "Invalid_contract"
            );
        }
    }

    function burn(uint256 _tokenId) external override {
        require(msg.sender == bettingContract, "Only_Betting_Contract");
        address owner = ownerOf(_tokenId);
        require(owner != address(0), "Invalid_tokenId");

        balances[owner] -= 1;
        totalSupply--;
        delete _owners[_tokenId];
        delete wildcardMetadata[_tokenId];

        emit Transfer(owner, address(0), _tokenId);
    }

    function transfer(address _to, uint256 _tokenId) public {
        delete allowed[_tokenId];

        address owner = ownerOf(_tokenId);

        balances[owner] -= 1;
        balances[_to] += 1;
        _owners[_tokenId] = _to;
    }

    function currentTokenID() external view override returns (uint256) {
        return _currentTokenID;
    }

    function allowance(uint256 _tokenId) external view returns (address) {
        return allowed[_tokenId];
    }

    function getWildcardTypes() external pure returns (WildcardType[] memory) {
        WildcardType[] memory enumValues = new WildcardType[](2);
        enumValues[0] = WildcardType.DayBefore;
        enumValues[1] = WildcardType.doubleSpending;
        return enumValues;
    }

    function getApproved(uint256 tokenId) public view returns (address) {
        require(
            _exists(tokenId),
            "ERC721: approved query for nonexistent token"
        );
        return allowed[tokenId];
    }

    function _exists(uint256 tokenId) internal view returns (bool) {
        return _owners[tokenId] != address(0);
    }

    function isApprovedForAll(
        address owner,
        address newOperator
    ) public view returns (bool) {
        return operator[owner][newOperator];
    }
}
