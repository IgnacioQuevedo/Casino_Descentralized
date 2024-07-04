const { ethers } = require('hardhat');

async function main() {
  console.log(
    '---------------------------------------------------------------------------------------'
  );
  console.log('-- Deploy contracts process start...');
  console.log(
    '---------------------------------------------------------------------------------------'
  );

  [owner, addr1, addr2, nonOwner, invalidAddress] = await ethers.getSigners();

  const gasLimit = 30000000;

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

  await galeonContract.connect(owner).setMintPrice(1);
  await galeonContract.connect(owner).setWithrawFee(50);

  console.log('Galeon Contract deployed to: ' + galeonContract.address);
  ('--------------------------------------------------------------------------------------- GALEON DEPLOY');

  const commissionFee = 500;

  BettingContract = await ethers.getContractFactory('BettingContract');
  bettingContract = await BettingContract.deploy(
    commissionFee,
    ownersContract.address
  );
  await bettingContract.deployed();

  await bettingContract.connect(owner).setCommissionFee(commissionFee);
  await bettingContract
    .connect(owner)
    .setMinBetAmount(ethers.utils.parseEther('0.1'));
  await bettingContract.setEpochResult(0, 1);

  console.log('BettingContract deployed to: ' + bettingContract.address);

  console.log('Setter OwnersContract');

  await ownersContract
    .connect(owner)
    .setBettingContract(bettingContract.address);
  await ownersContract.connect(owner).setGaleonContract(galeonContract.address);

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

  console.log('Setter BetCertificate' + betCertificate.address);
  await betCertificate.setApprovalForAll(owner.address, true);

  ('--------------------------------------------------------------------------------------- BET CERTIFICATE DEPLOY');

  Wildcard = await ethers.getContractFactory('Wildcard');
  wildcard = await Wildcard.deploy(
    'WildCard',
    'WC',
    'https://example.com/',
    bettingContract.address
  );
  await wildcard.deployed();

  await wildcard.connect(owner).setApprovalForAll(owner.address, true);

  console.log('Wildcard: ' + wildcard.address);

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
