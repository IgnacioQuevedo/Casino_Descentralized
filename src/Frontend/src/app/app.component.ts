import { Component } from '@angular/core';

import { ethers } from 'ethers';
declare global {
  interface Window {
    ethereum?: any;
  }
}
const provider = new ethers.providers.Web3Provider(window.ethereum);
const contractAbi = [
  'function price() external pure returns(uint256)',
  'function mint(address _recipient) external payable',
  'function ownerOf(uint256 _tokenId) public view returns (address)',
  'function transfer(address _to, uint256 _tokenId) public',
  'function approve(address _approved, uint256 _tokenId) external override',
  'function setApprovalForAll(address _operator, bool _approved) external override',
  'function burn(uint256 _tokenId) external override',
  'function currentTokenID() external view override returns (uint256)',
  'function balanceOf(address _owner) external view override returns (uint256)',
  'function getBetMetadata(uint256 _tokenId) external view override returns (BetMetadata memory)',
  'function safeTransfer(address _to, uint256 _tokenId) external override',
  'function safeTransferFrom(address _from, address _to, uint256 _tokenId) external override',
];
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
  'function balanceOf(address _owner) external view override returns (uint256)',
  'function ownerOf(uint256 _tokenId) public view returns (address)',
  'function getMetadata(uint256 _tokenId) external view override returns (WildcardMetadata memory)',
  'function mintPrice(WildcardType _WildcardType) external view override returns (uint256)',
  'function setMintPrice(WildcardType _WildcardType, uint256 _mintprice) external override',
  'function safeTransfer(address _to, uint256 _tokenId) external override',
  'function safeTransferFrom(address _from,address _to,uint256 _tokenId) external override',
  'function approve(address _approved, uint256 _tokenId) external override',
  'function setApprovalForAll(address _operator,bool _approved) external override',
  'function mint(address _to,uint256 _betId,WildcardType _wildcardType) external override',
  'function burn(uint256 _tokenId) external override',
  'function transfer(address _to, uint256 _tokenId) public',
  'function currentTokenID() external view override returns (uint256)',
  'function allowance(uint256 _tokenId) external view returns (address)',
  'function getWildcardTypes() external pure returns (WildcardType[] memory)',
  'function getApproved(uint256 tokenId) public view returns (address)',
  'function _exists(uint256 tokenId) internal view returns (bool)',
  'function isApprovedForAll(address owner,address newOperator) public view returns (bool)',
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
  ERC20Contract: any | null = null;
  ERC721Contract: any | null = null;
  galeonContract: any | null = null;
  wildcardContract: any | null = null;

  async connectWallet() {
    await provider.send('eth_requestAccounts', []);

    const signer = provider.getSigner();
    this.address = await signer.getAddress();
    this.isConnected = true;

    this.ERC20Contract = new ethers.Contract(
      '0x40e543cb946cd44abcad36281851a9fdd74e8f50',
      contractAbi,
      signer
    );

    this.ERC721Contract = new ethers.Contract(
      '0x40e543cb946cd44abcad36281851a9fdd74e8f50',
      contractAbi,
      signer
    );

    this.galeonContract = new ethers.Contract(
      '0x40e543cb946cd44abcad36281851a9fdd74e8f50',
      galeonContractAbi,
      signer
    );

    this.wildcardContract = new ethers.Contract(
      '0x40e543cb946cd44abcad36281851a9fdd74e8f50',
      wildcardContractAbi,
      signer
    );
  }

  async getPrice() {
    if (!this.isConnected) {
      return;
    }

    this.price = await this.ERC20Contract.price();
  }

  async buyToken() {
    const tokensAComprar = 10;
    const weiaGastar = tokensAComprar * this.price;

    await this.ERC20Contract.mint(this.address, { value: weiaGastar });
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
