// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "src/interfaces/IBet.sol";
import "src/contracts/Galeon.sol";
import "src/contracts/Wildcard.sol";
import "src/contracts/BetCertificate.sol";
import "src/interfaces/IBettingContract.sol";
import "src/contracts/OwnersContract.sol";
import "src/interfaces/IOwnersContract.sol";

contract BettingContract is IBettingContract {
    // Max comission fee 7%
    uint256 public constant MAX_COMISSION_FEE = 700;
    // Constante for 100%
    uint256 public constant ONE_HUNDRED_PERCENT = 10_000;

    address private _galeonContract;
    uint256 private _betAmount;
    address private _wildcardContract;
    address private _betCertificateContract;
    address private _ownersContract;
    uint256 public override commissionFee;
    uint256 public override minBetAmount;
    uint256 public override totalFee;
    uint256 public override bountyToCollect;

    mapping(uint256 => Epoch) public epochs;
    mapping(uint256 => BetMetadata) public bets;

    event NewBet(uint256 indexed betId, address indexed bettor, uint256 amount);

    constructor(uint256 _commissionFee, address ownersContractAddress) {
        require(
            _commissionFee > 0 && _commissionFee <= MAX_COMISSION_FEE,
            "Invalid_commissionFee"
        );
        require(ownersContractAddress != address(0), "Invalid_ownersContract");
        commissionFee = _commissionFee;
        _ownersContract = ownersContractAddress;
    }

    function galeonContract() external view override returns (IGaleon) {
        return Galeon(_galeonContract);
    }

    function wildcardContract() external view override returns (IWildcard) {
        return Wildcard(_wildcardContract);
    }

    function betCertificateContract()
        external
        view
        override
        returns (IBetCertificate)
    {
        return IBetCertificate(_betCertificateContract);
    }

    function ownersContract() external view override returns (IOwnersContract) {
        return IOwnersContract(_ownersContract);
    }

    function getBetEpoch() public view override returns (uint256) {
        return ((block.timestamp / 1 days) * 1 days) + 2 days;
    }

    function bet(uint256 _amount, EpochResult _betResult) external override {
        require(_amount >= minBetAmount, "Invalid_amount");
        require(
            Galeon(_galeonContract).balanceOf(msg.sender) >= _amount,
            "Insufficient_balance"
        );
        require(
            Galeon(_galeonContract).allowance(msg.sender, address(this)) >=
                _amount,
            "Insufficient_allowance"
        );

        Galeon(_galeonContract).transferFrom(
            msg.sender,
            address(this),
            _amount
        );

        Epoch storage currentEpoch = epochs[getBetEpoch()];

        BetMetadata memory newBet = BetMetadata({
            epoch: getBetEpoch(),
            amount: _amount,
            result: _betResult
        });
        bets[_betAmount] = newBet;
        currentEpoch.bounty += _amount;
        _betAmount += 1;


        BetCertificate(_betCertificateContract).mint(msg.sender, _amount, getBetEpoch(), _betResult);

        emit NewBet(_betAmount, msg.sender, _amount);
    }

    function betWithWildcard(
        uint256 _amount,
        EpochResult _betResult,
        uint256 _wildcardId
    ) external override {
        require(_amount >= minBetAmount, "Invalid_amount");
        require(
            Galeon(_galeonContract).balanceOf(msg.sender) >= _amount,
            "Insufficient_balance"
        );
        require(
            Galeon(_galeonContract).allowance(msg.sender, address(this)) >=
                _amount,
            "Insufficient_allowance"
        );
        require(
            Wildcard(_wildcardContract).ownerOf(_wildcardId) == msg.sender,
            "Not_the_owner_of_the_wildcard"
        );

        Galeon(_galeonContract).transferFrom(
            msg.sender,
            address(this),
            _amount
        );
        Wildcard(_wildcardContract).burn(_wildcardId);

        
        Epoch storage currentEpoch = epochs[getBetEpoch()];

        BetMetadata memory newBet = BetMetadata({
            epoch: getBetEpoch(),
            amount: _amount,
            result: _betResult
        });
        bets[_betAmount] = newBet;
        _betAmount += 1;
        currentEpoch.bounty += _amount;

        emit NewBet(_betAmount, msg.sender, _amount);
    }

    function redeemWinBetCertificate(uint256 _betId) external override {
        BetMetadata memory betData = bets[_betId - 1];
        require(
            BetCertificate(_betCertificateContract).ownerOf(_betId) ==
                msg.sender,
            "Not_the_owner"
        );
        require(
            epochs[betData.epoch].result != EpochResult.Pending,
            "Bet_not_resolved"
        );
        require(
            betData.result == epochs[betData.epoch].result,
            "Your_bet_is_not_a_winner"
        );

        uint256 bounty = epochs[betData.epoch].bounty;
        uint256 fee = (bounty * commissionFee) / ONE_HUNDRED_PERCENT;
        uint256 reward = bounty - fee;

        require(bountyToCollect >= reward, "Insufficient_balance");

        Galeon(_galeonContract).transfer(msg.sender, reward);
        bountyToCollect -= reward;
        totalFee += fee;

        BetCertificate(_betCertificateContract).burn(_betId);

        delete bets[_betId - 1];

        _betAmount -= 1;
    }

    function redeemLostBetCertificate(
        uint256 _betId,
        WildcardType _wildcardType
    ) external override {
        BetMetadata memory betData = bets[_betId -1];

        require(
            BetCertificate(_betCertificateContract).ownerOf(_betId) == msg.sender, "Not_the_owner");
        require(
            epochs[betData.epoch].result != EpochResult.Pending,
            "Bet_not_resolved"
        );
        require(
            betData.result != epochs[betData.epoch].result,
            "Your_bet_is_not_a_loser"
        );

        uint256 mintPrice = Wildcard(_wildcardContract).mintPrice(_wildcardType);

        require(
            Galeon(_galeonContract).balanceOf(BetCertificate(_betCertificateContract).ownerOf(_betId)) >= mintPrice,"Insufficient_balance_to_pay_wildcard"
        );
        
        uint256 allowedTokens = Galeon(_galeonContract).allowance(BetCertificate(_betCertificateContract).ownerOf(_betId),address(this)
        );
        require(allowedTokens >= mintPrice, "Insufficient_allowance");

        Galeon(_galeonContract).transferFrom(msg.sender, address(this), mintPrice);
        
        Wildcard(_wildcardContract).mint(msg.sender, _betId, _wildcardType);

        BetCertificate(_betCertificateContract).burn(_betId);

        delete bets[_betId -1];
        _betAmount -= 1;
    }

    function setTokenContracts(
        address _galeonContractAddress,
        address _betCertificateContractAddress,
        address _wildcardContractAddress
    ) external override {
        require(
            OwnersContract(_ownersContract).isOwner(msg.sender),
            "Not_authorized"
        );
        require(_galeonContractAddress != address(0), "Invalid_galeonContract");
        require(
            _betCertificateContractAddress != address(0),
            "Invalid_betCertificateContract"
        );
        require(
            _wildcardContractAddress != address(0),
            "Invalid_wildcardContract"
        );

        _galeonContract = _galeonContractAddress;
        _betCertificateContract = _betCertificateContractAddress;
        _wildcardContract = _wildcardContractAddress;
    }

    function setMinBetAmount(uint256 _minBetAmount) external override {
        require(_minBetAmount > 0, "Invalid_minBetAmount");
        require(
            OwnersContract(_ownersContract).isOwner(msg.sender),
            "Not_authorized"
        );
        minBetAmount = _minBetAmount;
    }

    function setEpochResult(
        uint256 _epoch,
        EpochResult _result
    ) external override {
        require(block.timestamp >= _epoch + 1 days, "Invalid_betEpoch");
        require(
            epochs[_epoch].result == EpochResult.Pending,
            "Result_already_set"
        );

        uint256 bounty = epochs[_epoch].bounty;
        uint256 fee = (bounty * commissionFee) / ONE_HUNDRED_PERCENT;
        epochs[_epoch].fee = fee;
        totalFee += fee;
        bountyToCollect += (bounty - fee);

        epochs[_epoch].result = _result;
    }

    function setMintPrice(WildcardType _wildcardType, uint256 _mintprice) external override {
        require(_mintprice > 0, "Invalid_mintprice");
        Wildcard(_wildcardContract).setMintPrice(_wildcardType, _mintprice);
    }

    function setCommissionFee(uint256 _commissionFee) external override {
        require(
            _commissionFee > 0 && _commissionFee <= MAX_COMISSION_FEE,
            "Invalid_commissionFee"
        );
        require(
            OwnersContract(_ownersContract).isOwner(msg.sender),
            "Not_authorized"
        );
        commissionFee = _commissionFee;
    }

    function claimGaleons() external override returns (uint256) {
        require(
            OwnersContract(_ownersContract).isOwner(msg.sender),
            "Not_authorized"
        );
        require(totalFee > 0, "No_fees_to_claim");

        uint256 feeAmount = totalFee;
        totalFee = 0;
        Galeon(_galeonContract).transfer(_ownersContract, feeAmount);

        return feeAmount;
    }

    // Funciones auxiliares para testear el contrato:
    function mintCertificateForTests(
        address _to,
        uint256 _amount,
        uint256 _epoch,
        EpochResult _result
    ) external {
        BetCertificate(_betCertificateContract).mint(
            _to,
            _amount,
            _epoch,
            _result
        );
    }
}
