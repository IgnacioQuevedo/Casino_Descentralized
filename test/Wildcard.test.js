const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('Wildcard', function () {
  let Wildcard;
  let wildcard;
  let owner;
  let bettingContract;
  let addr1;
  let addr2;

  beforeEach(async function () {
    Wildcard = await ethers.getContractFactory('Wildcard');
    [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
    wildcard = await Wildcard.deploy(
      'WildCard',
      'WC',
      'https://example.com/',
      bettingContract.address
    );
    await wildcard.deployed();
  });

  describe('Deployment', function () {
    it('Should deploy Wildcard', async function () {
      const name = 'WildCard';
      const symbol = 'WC';
      const tokenURI = 'https://ipfs.io/ipfs/QmZ';
      const [bettingContract] = await ethers.getSigners();

      wildcard = await ethers.deployContract(
        'Wildcard',
        [name, symbol, tokenURI, bettingContract.address],
        {}
      );
    });
  });

  describe('Getters', function () {
    it('Should return the correct name', async function () {
      expect(await wildcard.name()).to.equal('WildCard');
    });

    it('Should return the correct symbol', async function () {
      expect(await wildcard.symbol()).to.equal('WC');
    });

    it('Should return the correct tokenURI', async function () {
      expect(await wildcard.tokenURI()).to.equal('https://example.com/');
    });

    it('Should return the correct bettingContract address', async function () {
      expect(await wildcard.bettingContract()).to.equal(
        bettingContract.address
      );
    });

    it('Should return the correct totalSupply', async function () {
      expect(await wildcard.totalSupply()).to.equal(0);
    });
  });
});
