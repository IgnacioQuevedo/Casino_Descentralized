const { ethers } = require('hardhat');

const ownersContractPath = 'contracts/OwnersContract.sol:OwnersContract';
let ownersContractInstance;

async function main() {
  console.log(
    '---------------------------------------------------------------------------------------'
  );
  console.log('-- Deploy contracts process start...');
  console.log(
    '---------------------------------------------------------------------------------------'
  );

  const [deployer] = await ethers.getSigners();
  const commissionFee = 500;

  const ownersContract = await ethers.getContractFactory(
    ownersContractPath,
    deployer
  );

  ownersContractInstance = await ownersContract.deploy();

  await ownersContractInstance.deployed();

  const Galeon = await ethers.getContractFactory('Galeon');
  galeonContract = await Galeon.deploy(_name, _symbol, ownersContract.address);
  await galeonContract.deployed();

  BettingContract = await ethers.getContractFactory('BettingContract');
  bettingContract = await BettingContract.deploy(
    commissionFee,
    ownersContract.address
  );
  await bettingContract.deployed();

  BetCertificate = await ethers.getContractFactory('BetCertificate');
  betCertificate = await BetCertificate.deploy(
    'BetCert',
    'BC',
    'https://example.com/',
    bettingContract.address
  );
  await betCertificate.deployed();

  Wildcard = await ethers.getContractFactory('Wildcard');
  wildcard = await Wildcard.deploy(
    'WildCard',
    'WC',
    'https://example.com/',
    bettingContract.address
  );
  await wildcard.deployed();

  await galeonContract.connect(owner).setMintPrice(1);
  await galeonContract.connect(owner).setWithrawFee(100);

  console.log('-- Contract Address:\t');
  console.log(
    '---------------------------------------------------------------------------------------'
  );
  console.log('-- Contracts have been successfully deployed');
  console.log(
    '---------------------------------------------------------------------------------------'
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
