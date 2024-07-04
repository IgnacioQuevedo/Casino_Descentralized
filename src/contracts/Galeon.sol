// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IGaleon.sol";
import "src/contracts/OwnersContract.sol";

contract Galeon is IGaleon {
    // Max withdraw fee 2%
    uint256 public constant MAX_WITHDRAW_FEE = 200;
    // Constante for 100%
    uint256 public constant ONE_HUNDRED_PERCENT = 10_000;

    address public ownersContractAddress;
    OwnersContract public ownersContract;

    string public name;
    string public symbol;
    uint256 public decimals;
    uint256 public totalSupply;
    uint256 public mintPrice;
    uint256 public withrawFee;
    uint256 public withrawFeesAmount;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(
        address indexed owner,
        address indexed spender,
        uint256 value
    );

    constructor(
        string memory _name,
        string memory _symbol,
        address payable _ownersContractAddress
    ) {
        require(bytes(_name).length > 0, "Token name must not be empty");
        require(
            bytes(_symbol).length > 2,
            "Token Symbol must be greater than 2 characters"
        );
        require(
            _ownersContractAddress != address(0),
            "Invalid_owners_contract_address"
        );

        name = _name;
        symbol = _symbol;
        decimals = 18;
        ownersContractAddress = _ownersContractAddress;
        ownersContract = OwnersContract(_ownersContractAddress);
    }

    function transfer(address _to, uint256 _value) external {
        require(_to != address(0), "Invalid_address");
        require(_value > 0, "Invalid_value");
        require(msg.sender != _to, "Invalid_recipient");
        require(balanceOf[msg.sender] >= _value, "Insufficient_balance");

        balanceOf[msg.sender] -= _value;
        balanceOf[_to] += _value;

        emit Transfer(msg.sender, _to, _value);
    }

    function mint(uint256 _amount) external payable {
        require(mintPrice > 0, "Invalid_mint_price");
        require(_amount > 0, "Invalid_amount");

        uint256 totalCost = mintPrice * _amount;
        require(msg.value >= totalCost, "Insufficient_value");

        totalSupply += _amount;
        balanceOf[msg.sender] += _amount;

        if (msg.value > totalCost) {
            payable(msg.sender).transfer(msg.value - totalCost);
        }

        emit Transfer(address(0), msg.sender, _amount);
    }

    function transferFrom(address _from, address _to, uint256 _value) external {
        require(_from != address(0), "Invalid_address");
        require(_to != address(0), "Invalid_address");
        require(_to != _from, "Invalid_recipient");
        require(_value > 0, "Invalid_value");
        require(balanceOf[_from] >= _value, "Insufficient_balance");
        require(
            msg.sender == _from || allowance[_from][msg.sender] >= _value,
            "Insufficient_allowance"
        );

        balanceOf[_from] -= _value;
        balanceOf[_to] += _value;
        if (msg.sender != _from) {
            allowance[_from][msg.sender] -= _value;
        }

        emit Transfer(_from, _to, _value);
    }

    function approve(address _spender, uint256 _value) external {
        require(_spender != address(0), "Invalid_address");
        require(msg.sender != _spender, "Invalid_recipient");
        require(balanceOf[msg.sender] >= _value, "Insufficient_balance");

        allowance[msg.sender][_spender] = _value;
        emit Approval(msg.sender, _spender, _value);
    }

    function redeem(uint256 _amount) external {
        uint256 amountToRedeem = _amount;
        if (_amount == 0) amountToRedeem = balanceOf[msg.sender];

        require(balanceOf[msg.sender] > 0, "Zero_balance");
        require(
            balanceOf[msg.sender] >= amountToRedeem,
            "Insufficient_balance"
        );

        uint256 fee = (amountToRedeem * withrawFee) / ONE_HUNDRED_PERCENT;
        uint256 amountAfterFee = amountToRedeem - fee;

        withrawFeesAmount += fee;

        balanceOf[msg.sender] -= amountToRedeem;
        totalSupply -= amountToRedeem;

        payable(msg.sender).transfer(amountAfterFee);

        emit Transfer(msg.sender, address(0), amountToRedeem);
    }

    function setMintPrice(uint256 _mintPrice) external {
        require(_mintPrice > 0, "Invalid_mint_price");
        require(ownersContract.isOwner(msg.sender), "Not_authorized");

        mintPrice = _mintPrice;
    }

    function setWithrawFee(uint256 _fee) external {
        require(_fee > 0 && _fee <= MAX_WITHDRAW_FEE, "Invalid_withdraw_fee");
        require(ownersContract.isOwner(msg.sender), "Not_authorized");
        withrawFee = _fee;
    }

    function withdrawFeeAmount() external returns (uint256 _feeAmount) {
        require(msg.sender == ownersContractAddress, "Not_authorized");
        require(withrawFeesAmount > 0, "No_fees_to_withdraw");
        require(
            address(this).balance >= withrawFeesAmount,
            "Insufficient_balance"
        );

        uint256 feeAmount = withrawFeesAmount;
        withrawFeesAmount = 0;
        
        payable(ownersContractAddress).transfer(feeAmount);

        emit Transfer(address(this), ownersContractAddress, feeAmount);
        return feeAmount;
    }
}

