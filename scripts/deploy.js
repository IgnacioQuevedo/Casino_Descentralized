const { ethers } = require('hardhat');

const ownersContractPath = 'contracts/OwnersContract.sol:ERC20';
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

  const ownersContract = await ethers.getContractFactory(
    ownersContractPath,
    deployer
  );
  ownersContractInstance = await ownersContract.deploy();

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
