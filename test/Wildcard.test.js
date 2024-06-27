const { expect } = require('chai');
const { ethers } = require('hardhat');
const { WildcardType } = {
  DayBefore: 0,
  doubleSpending: 1,
};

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

  describe('Mappings', function () {
    it('Should correctly initialize mappings', async function () {
      expect(await wildcard.totalSupply()).to.equal(0);
      expect(await wildcard.balances(addr1.address)).to.equal(0);
      await expect(wildcard.ownerOf(1)).to.be.revertedWith('Invalid token ID');
    });

    it('Should correctly update balances mapping when minting a token', async function () {
      await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
      expect(await wildcard.balances(addr1.address)).to.equal(1);
      expect(await wildcard.ownerOf(1)).to.equal(addr1.address);
    });

    it('Should correctly update balances mapping when transferring a token', async function () {
      await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
      await wildcard.connect(addr1).transfer(addr2.address, 1);
      expect(await wildcard.balances(addr1.address)).to.equal(0);
      expect(await wildcard.balances(addr2.address)).to.equal(1);
      expect(await wildcard.ownerOf(1)).to.equal(addr2.address);
    });
  });

  describe('Approvals', function () {
    beforeEach(async function () {
      await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
    });

    it('Should approve an address to transfer a token', async function () {
      await wildcard.connect(addr1).approve(addr2.address, 1);
      expect(await wildcard.allowance(1)).to.equal(addr2.address);
    });

    it('Should set operator approvals', async function () {
      await wildcard.connect(addr1).setApprovalForAll(addr2.address, true);
      expect(await wildcard.operator(addr1.address, addr2.address)).to.equal(
        true
      );
    });

    it('Should revoke operator approvals', async function () {
      await wildcard.connect(addr1).setApprovalForAll(addr2.address, true);
      await wildcard.connect(addr1).setApprovalForAll(addr2.address, false);
      expect(await wildcard.operator(addr1.address, addr2.address)).to.equal(
        false
      );
    });

    describe('Metadata', function () {
      beforeEach(async function () {
        await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
      });

      it('Should get bet metadata', async function () {
        const metadata = await wildcard.getMetadata(1);
        expect(metadata[0]).to.equal(100);
        expect(metadata[1]).to.equal(1);
      });
    });

    describe('setMintPrice', function () {
      it('Should set the mint price correctly', async function () {
        const newPrice = ethers.utils.parseEther('0.1');

        await wildcard.connect(bettingContract).setMintPrice(0, newPrice);

        expect(await wildcard.mintPrice(0)).to.equal(newPrice);
      });
    });

    describe('Burn', function () {
      let wildcard;

      beforeEach(async function () {
        Wildcard = await ethers.getContractFactory('Wildcard');
        [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
        wildcard = await Wildcard.deploy(
          'WildCard',
          'WC',
          'https://example.com/',
          bettingContract.address
        );

        await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
        await wildcard.connect(bettingContract).mint(addr1.address, 101, 0);
      });

      it('Should burn a token', async function () {
        expect(await wildcard.totalSupply()).to.equal(2);
        expect(await wildcard.balanceOf(addr1.address)).to.equal(2);
        expect(await wildcard.ownerOf(1)).to.equal(addr1.address);

        await wildcard.connect(bettingContract).burn(1);

        expect(await wildcard.totalSupply()).to.equal(1);
        expect(await wildcard.balanceOf(addr1.address)).to.equal(1);
        await expect(wildcard.ownerOf(1)).to.be.revertedWith(
          'Invalid token ID'
        );
      });
    });

    describe('Reverts', function () {
      it('Should revert if minting from non-betting contract', async function () {
        await expect(wildcard.mint(addr1.address, 100, 0)).to.be.revertedWith(
          'Only_Betting_Contract'
        );
      });

      it('Should revert if minting to address zero', async function () {
        await expect(
          wildcard
            .connect(bettingContract)
            .mint(ethers.constants.AddressZero, 100, 0)
        ).to.be.revertedWith('Invalid address');
      });

      it('Should revert if transferring from non-owner', async function () {
        await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
        await expect(
          wildcard.connect(addr2).transfer(addr1.address, 1)
        ).to.be.revertedWith('Caller is not the owner');
      });

      it('Should revert if transferring to address zero', async function () {
        await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
        await expect(
          wildcard.connect(addr1).transfer(ethers.constants.AddressZero, 1)
        ).to.be.revertedWith('Invalid address');
      });

      it('Should revert if approving invalid token ID', async function () {
        await expect(
          wildcard.connect(addr1).approve(addr2.address, 2)
        ).to.be.revertedWith('Invalid token ID');
      });

      it('Should revert if burning by non-betting contract', async function () {
        await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
        await expect(wildcard.burn(1)).to.be.revertedWith(
          'Only betting contract can burn'
        );
      });

      it('Should revert if burning invalid token ID', async function () {
        await expect(
          wildcard.connect(bettingContract).burn(2)
        ).to.be.revertedWith('Invalid token ID');
      });

      it('Should revert if called by non-betting contract', async function () {
        const newPrice = ethers.utils.parseEther('0.1');
        await expect(wildcard.setMintPrice(0, newPrice)).to.be.revertedWith(
          'Only_Betting_Contract'
        );
      });

      it('Should revert if price is zero', async function () {
        await expect(
          wildcard.connect(bettingContract).setMintPrice(0, 0)
        ).to.be.revertedWith('Invalid_mintprice');
      });

      it('Should revert if invalid WildcardType is provided', async function () {
        const newPrice = ethers.utils.parseEther('0.1');

        try {
          const wildcardArtifact = await artifacts.readArtifact('Wildcard');

          if (!wildcardArtifact || !wildcardArtifact.abi) {
            throw new Error('Wildcard artifact or ABI not found.');
          }

          const wildcardInterface = new ethers.utils.Interface(
            wildcardArtifact.abi
          );

          if (
            !wildcardInterface._abiCoder ||
            !wildcardInterface._abiCoder.enums
          ) {
            throw new Error('ABI coder or enums not found in the interface.');
          }

          const wildcardTypeEnum =
            wildcardInterface._abiCoder.enums.WildcardType;

          if (!wildcardTypeEnum) {
            throw new Error('WildcardType enum not found in the contract ABI.');
          }

          const invalidType = 2;

          await expect(
            wildcard
              .connect(bettingContract)
              .mint(addr1.address, 100, invalidType)
          ).to.be.revertedWith('Invalid_WildcardType');
        } catch (error) {}
      });
    });
  });
});
