import { Component } from '@angular/core';

import { ethers } from 'ethers';
declare global {
  interface Window {
    ethereum?: any;
  }
}
const provider = new ethers.providers.Web3Provider(window.ethereum);

const galeonContractAbi = [
  'function transfer(address _to, uint256 _value) external',
  'function mint(uint256 _amount) external payable',
  'function transferFrom(address _from, address _to, uint256 _value) external',
  'function approve(address _spender, uint256 _value) external',
  'function redeem(uint256 _amount) external',
  'function setMintPrice(uint256 _mintPrice) external',
  'function setWithrawFee(uint256 _fee) external',
  'function withdrawFeeAmount() external returns (uint256 _feeAmount)',
];
const wildcardContractAbi = [
  'function balanceOf(address _owner) external view returns (uint256)',
  'function ownerOf(uint256 _tokenId) public view returns (address)',
  'function getMetadata(uint256 _tokenId) external view returns (WildcardMetadata memory)',
  'function mintPrice(WildcardType _WildcardType) external view returns (uint256)',
  'function setMintPrice(WildcardType _WildcardType, uint256 _mintprice) external',
  'function safeTransfer(address _to, uint256 _tokenId) external',
  'function safeTransferFrom(address _from, address _to, uint256 _tokenId) external',
  'function approve(address _approved, uint256 _tokenId) external',
  'function setApprovalForAll(address _operator, bool _approved) external',
  'function mint(address _to,uint256 _betId,WildcardType _wildcardType) external',
  'function burn(uint256 _tokenId) external',
  'function transfer(address _to, uint256 _tokenId) public',
  'function currentTokenID() external view returns (uint256)',
  'function allowance(uint256 _tokenId) external view returns (address)',
  'function getWildcardTypes() external pure returns (WildcardType[] memory)',
  'function getApproved(uint256 tokenId) public view returns (address)',
  'function _exists(uint256 tokenId) internal view returns (bool)',
  'function isApprovedForAll(address owner, address newOperator) public view returns (bool)',
];

const ownersContractAbi = [
  'function bettingContract() external view returns(address _bettingContract)',
  'function galeonContract() external view returns(address _galeonContract)',
  'function ownersCount() external view returns(uint256 _ownersCount)',
  'function ownersList(uint256 _ownerIndex) external view returns(address _ownerAddress)',
  'function getOwner(address _owner) external view returns(Owner memory _ownerMetadata)',
  'function isOwner(address _owner) external view returns (bool)',
  'function addOwner(address _owner) external',
  'function removeOwner(address _owner) external',
  'function setBettingContract(address _bettingContract) external',
  'function setGaleonContract(address _galeonContract) external',
  'function claimGaleons() external',
  'function claimEth() external',
  'function withdrawGaleons(uint256 _amount) external',
  'function withdrawEth(uint256 _amount) external',
];

const bettingContractAbi = [
  'function galeonContract() external view returns(IGaleon)',
  'function wildcardContract() external view returns(IWildcard)',
  'function betCertificateContract() external view returns(IBetCertificate)',
  'function ownersContract() external view returns(IOwnersContract);',
  'function minBetAmount() external view returns(uint256)',
  'function totalFee() external view returns(uint256)',
  'function bountyToCollect() external view returns(uint256)',
  'function commissionFee() external view returns(uint256)',
  'function getBetEpoch() external view returns(uint256)',
  'function bet(uint256 _amount, EpochResult _betResult) external',
  'function betWithWildcard(uint256 _amount, EpochResult _betResult, uint256 _wildcardId) external',
  'function redeemWinBetCertificate(uint256 _betId) external',
  'function redeemLostBetCertificate(uint256 _betId, WildcardType _wildcardType) external',
  'function setTokenContracts(address _galeonContract, address _betCertificateContract, address _wildcardContract) external',
  'function setMinBetAmount(uint256 _minBetAmount) external',
  'function setEpochResult(uint256 _epoch, EpochResult _result) external',
  'function setMintPrice(WildcardType _WildcardType, uint256 _mintprice) external',
  'function setCommissionFee(uint256 _commissionFee) external',
  'function claimGaleons() external returns (uint256)',
];

const betCertificateContractAbi = [
  'function name() external view returns (string memory _name)',
  'function symbol() external view returns (string memory _symbol)',
  'function tokenURI() external view returns (string memory _tokenURI)',
  'function totalSupply() external view returns (uint256)',
  'function balanceOf(address _owner) external view returns (uint256)',
  'function ownerOf(uint256 _tokenId) external view returns (address)',
  'function allowance(uint256 _tokenId) external view returns (address)',
  'function operator(address _oener, address _operator) external view returns (bool)',
  'function getBetMetadata(uint256 _tokenId) external view returns (BetMetadata memory _betMetadata)',
  'function bettingContract() external view returns (address)',
  'function safeTransfer(address _to, uint256 _tokenId) external',
  'function safeTransferFrom(address _from, address _to, uint256 _tokenId) external',
  'function approve(address _approved, uint256 _tokenId) external',
  'function setApprovalForAll(address _operator, bool _approved) external',
  'function mint(address _to, uint256 _amount, uint256 _betEpoch, EpochResult _betResult) external returns(uint256 _betId)',
  'function burn(uint256 _tokenId) external',
  'function currentTokenID() external view returns (uint256 _currentTokenID)',
];

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  title = 'Example Frontend';

  isConnected = false;
  price = 0;
  address = '';

  galeonContract: any | null = null;
  wildcardContract: any | null = null;
  betCertificateContract: any | null = null;
  bettingContract: any | null = null;
  ownersContract: any | null = null;

  async connectWallet() {
    await provider.send('eth_requestAccounts', []);

    const signer = provider.getSigner();
    this.address = await signer.getAddress();
    this.isConnected = true;

    this.galeonContract = new ethers.Contract(
      '0x4a93185f41416314ae84f3f106Cb9Fdd5A41F4F1',
      galeonContractAbi,
      signer
    );

    this.wildcardContract = new ethers.Contract(
      '0x3c159F6C50FeB0F972a87E9FB272fd16d3c08BE5',
      wildcardContractAbi,
      signer
    );

    this.bettingContract = new ethers.Contract(
      '0x41480bCC5a2BBd4f69DED0B946A274c6cfB9a209',
      bettingContractAbi,
      signer
    );

    this.betCertificateContract = new ethers.Contract(
      '0x8EcAE880c0959Daa8A8395AFc6e5F01CE5d635c7',
      betCertificateContractAbi,
      signer
    );

    this.ownersContract = new ethers.Contract(
      '0x593E0CCe92aEE31DBB129ddd5Ae9a1C511ae61Eb',
      ownersContractAbi,
      signer
    );
  }

  async getPrice() {
    if (!this.isConnected) {
      return;
    }
  }

  async buyToken() {
    const tokensAComprar = 10;
    const weiaGastar = tokensAComprar * this.price;
  }

  priceText() {
    if (!this.isConnected) {
      return 'Connect Wallet First';
    } else if (this.price == 0) {
      return 'Update Price';
    }
    return `${this.price}`;
  }
}
