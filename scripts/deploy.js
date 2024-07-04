const { ethers } = require('hardhat');

async function main() {
  console.log(
    '---------------------------------------------------------------------------------------'
  );
  console.log('-- Deploy contracts process start...');
  console.log(
    '---------------------------------------------------------------------------------------'
  );

  const OwnersContract = await ethers.getContractFactory('OwnersContract');
  ownersContract = await OwnersContract.deploy();
  await ownersContract.deployed();

  console.log('Owners Contract deployed to:', ownersContract.address);

  ('--------------------------------------------------------------------------------------- OWNER DEPLOY');

  const _name = 'GALEON';
  const _symbol = 'GAL';

  const Galeon = await ethers.getContractFactory('Galeon');
  galeonContract = await Galeon.deploy(_name, _symbol, ownersContract.address);
  await galeonContract.deployed();

  console.log('Galeon Contract deployed to: ' + galeonContract.address);
  ('--------------------------------------------------------------------------------------- GALEON DEPLOY');

  const commissionFee = 500;

  BettingContract = await ethers.getContractFactory('BettingContract');
  bettingContract = await BettingContract.deploy(
    commissionFee,
    ownersContract.address
  );
  await bettingContract.deployed();

  console.log('BettingContract deployed to: ' + bettingContract.address);

  console.log('Setter OwnersContract');

  [owner] = await ethers.getSigners();

  await ownersContract.addOwner(owner.address);
  await ownersContract
    .connect(owner)
    .setBettingContract(bettingContract.address);
  await ownersContract.setGaleonContract(galeonContract.address);

  ('--------------------------------------------------------------------------------------- BETTING CONTRACT DEPLOY');

  BetCertificate = await ethers.getContractFactory('BetCertificate');
  betCertificate = await BetCertificate.deploy(
    'BetCert',
    'BC',
    'https://example.com/',
    bettingContract.address
  );
  await betCertificate.deployed();

  console.log('BetCertificate deployed to: ' + betCertificate.address);

  ('--------------------------------------------------------------------------------------- BET CERTIFICATE DEPLOY');

  Wildcard = await ethers.getContractFactory('Wildcard');
  wildcard = await Wildcard.deploy(
    'WildCard',
    'WC',
    'https://example.com/',
    bettingContract.address
  );
  await wildcard.deployed();

  console.log('wildcard deployed to: ' + wildcard.address);

  console.log('Setter Wildcard');
  await galeonContract.setWithdrawFee(withdrawFee);

  console.log('FINALIZA ACA');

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
