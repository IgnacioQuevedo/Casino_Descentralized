const { ethers } = require("hardhat");
const { expect } = require("chai");

describe("OwnersContract Tests", function () {
    let ownersContract;
    let owner;
    let bettingContract;
    let addr2;
    let addr1;
    let nonOwner;
    let invalidAddress;
    let commissionFee = 500;

    beforeEach(async function () {
        [owner, addr1, addr2, nonOwner, invalidAddress] = await ethers.getSigners();
        const OwnersContract = await ethers.getContractFactory("OwnersContract");
        ownersContract = await OwnersContract.deploy();
        await ownersContract.deployed();

        const BettingContract = await ethers.getContractFactory("BettingContract");
        bettingContract = await BettingContract.deploy(commissionFee, ownersContract.address);
        await bettingContract.deployed();

        const GaleonContract = await ethers.getContractFactory("Galeon");
        galeonContract = await GaleonContract.deploy("GALEON","GAL", ownersContract.address);
        await galeonContract.deployed();
    });

    describe("OwnersContract Deployment", function () {
        it("Deploying OwnersContract", async function () {
            const OwnersContract = await ethers.getContractFactory("OwnersContract");
            const ownersContract = await OwnersContract.deploy();
            await ownersContract.deployed();
            expect(ownersContract.address).to.not.be.undefined;
        });
    });

    describe("OwnersCount Validations", function () {
        it("Owners count should be get and set", async function () {
            expect(await ownersContract.ownersCount()).to.be.equal(1);
        });
    });

    describe("IsOwner Validations", function () {
        it("IsOwner should be true for the creator", async function () {
            expect(await ownersContract.isOwner(owner.address)).to.be.true;
        });

        it("IsOwner should be false for non-owners", async function () {
            expect(await ownersContract.isOwner(nonOwner.address)).to.be.false;
        });
    });

    describe("GetOwner Validations", function () {
        it("GetOwner should return owner meta data", async function () {
            const ownerData = await ownersContract.getOwner(owner.address);

            expect(ownerData.isOwner).to.be.true;
            expect(ownerData.ownerIndex).to.be.equal(0);
            expect(ownerData.galeonsToClaim).to.be.equal(0);
            expect(ownerData.ethToClaim).to.be.equal(0);
        });
    });

    describe("AddOwner Validations", function () {
        it("Should add a new owner", async function () {

            await ownersContract.addOwner(nonOwner.address);

            expect(await ownersContract.isOwner(nonOwner.address)).to.be.true;

            const ownerData = await ownersContract.getOwner(nonOwner.address);
            expect(ownerData.isOwner).to.be.true;
            expect(ownerData.ownerIndex).to.be.equal(1); // because it's the second owner (First is the creator)
            expect(ownerData.galeonsToClaim).to.be.equal(0);
            expect(ownerData.ethToClaim).to.be.equal(0);

            expect(await ownersContract.ownersCount()).to.be.equal(2);
        });

        it("Should not add an existing owner", async function () {

            await expect(ownersContract.addOwner(owner.address)).to.be.revertedWith("Already_an_owner");
        });

        it("Non-owner should not be able to add an owner", async function () {
            const [, , , , newOwner] = await ethers.getSigners();

            await expect(ownersContract.connect(nonOwner).addOwner(newOwner.address)).to.be.revertedWith("Not_an_owner");
        });

        it("Balances should be equals as before adding a new owner", async function () {
            const initialGaleonsClaimed = await ownersContract.galeonsClaimed();
            const initialEthsClaimed = await ownersContract.ethsClaimed();

            const initialOwnersCount = await ownersContract.ownersCount();

            await ownersContract.addOwner(nonOwner.address);
            const newOwnersCount = await ownersContract.ownersCount();

            expect(initialOwnersCount).to.be.equal(newOwnersCount - 1);
            expect(initialGaleonsClaimed).to.be.equal(await ownersContract.galeonsClaimed());
            expect(initialEthsClaimed).to.be.equal(await ownersContract.ethsClaimed());
        });

    });

    describe("RemoveOwner Validations", function () {
        it("Should revert if non-owner tries to remove an owner", async function () {
            const [, , , , newOwner] = await ethers.getSigners();
            await expect(ownersContract.connect(nonOwner).removeOwner(newOwner.address)).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if trying to remove a non-owner", async function () {
            await expect(ownersContract.removeOwner(nonOwner.address)).to.be.revertedWith("Not_an_owner");
        });

        it("Should remove an owner with no balances and update ownersCount", async function () {

            const [, , , , newOwner] = await ethers.getSigners();
            await ownersContract.addOwner(newOwner.address);

            await ownersContract.removeOwner(newOwner.address);
            expect(await ownersContract.isOwner(newOwner.address)).to.be.false;
            expect(await ownersContract.ownersCount()).to.be.equal(1);

            // Checking that owner metadata and owners list are deleted
            const ownerData = await ownersContract.getOwner(newOwner.address);
            expect(ownerData.isOwner).to.be.false;
            expect(ownerData.galeonsToClaim).to.be.equal(0);
            expect(ownerData.ethToClaim).to.be.equal(0);

            const removedOwnerAddress = await ownersContract.ownersList(1);
            expect(removedOwnerAddress).to.be.equal(ethers.constants.AddressZero);
        });

        it("Should mark an owner as non-owner but keep balances if they have balances", async function () {
            const [, , , , newOwner] = await ethers.getSigners();
            await ownersContract.connect(owner).addOwner(newOwner.address);

            await ownersContract.updateBalances(newOwner.address, 100, 200);

            await ownersContract.removeOwner(newOwner.address);
            let ownerData = await ownersContract.getOwner(newOwner.address);
            expect(await ownersContract.isOwner(newOwner.address)).to.be.false;
            expect(await ownersContract.ownersCount()).to.be.equal(2);

            // Check that owner metadata is not deleted
            ownerData = await ownersContract.getOwner(newOwner.address);
            expect(ownerData.isOwner).to.be.false;
            expect(ownerData.galeonsToClaim).to.be.equal(100);
            expect(ownerData.ethToClaim).to.be.equal(200);
        });

        it("Should remove an owner with positive balances correctly", async function () {
            const [, , , , newOwner] = await ethers.getSigners();
            await ownersContract.addOwner(newOwner.address);
            await ownersContract.updateBalances(newOwner.address, 50, 75);

            await ownersContract.removeOwner(newOwner.address);
            const ownerData = await ownersContract.getOwner(newOwner.address);
            expect(ownerData.galeonsToClaim).to.be.equal(50);
            expect(ownerData.ethToClaim).to.be.equal(75);
        });
        //ACA ME QUEDE
    });

    describe("SetBettingContract Validations", function () {
        it("Should revert if non-owner tries to set the betting contract", async function () {
            await expect(ownersContract.connect(nonOwner).setBettingContract(bettingContract.address)).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if setting an invalid address", async function () {
            await expect(
                ownersContract.connect(owner).setBettingContract(ethers.constants.AddressZero)
            ).to.be.revertedWith("Invalid_address");
        });

        it("Should revert with 'Invalid_contract' if the contract does not implement ERC721 token receiver", async function () {
            await expect(ownersContract.setBettingContract(invalidAddress.address))
                .to.be.revertedWith("Invalid_contract");
        });

        it("Should set the betting contract successfully", async function () {
            await ownersContract.connect(owner).setBettingContract(bettingContract.address);
            expect(await ownersContract.bettingContract()).to.equal(bettingContract.address);
        });
    });

    describe("ClaimGaleons Validations", function () {

        it("Should revert if caller is not an owner", async function () {
            await expect(ownersContract.connect(nonOwner).claimGaleons()).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if betting contract is not set", async function () {
            await expect(ownersContract.claimGaleons()).to.be.revertedWith("Betting_contract_not_set");
        });

        it("Should revert if galeon contract is not set", async function () {
            await ownersContract.connect(owner).setBettingContract(bettingContract.address);
            await expect(ownersContract.connect(owner).claimGaleons()).to.be.revertedWith("Galeon_contract_not_set");
        });
    });


    describe("ClaimEthereums Validations", function () {

        it("Should revert if caller is not an owner", async function () {
            await expect(ownersContract.connect(nonOwner).claimEth()).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if galeon contract is not set", async function () {
            await expect(ownersContract.connect(owner).claimEth()).to.be.revertedWith("Galeon_contract_not_set");
        });
    });

    describe("WithdrawGaleons Validations", function () {

        it("Should revert if caller is not an owner", async function () {
            await expect(ownersContract.connect(nonOwner).withdrawGaleons(100)).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if the owners tries to withdraw more than available galeonsgit", async function () {
            await ownersContract.updateBalances(owner.address, 50, 0);
            await expect(ownersContract.connect(owner).withdrawGaleons(100)).to.be.revertedWith("Insufficient_balance");
        });

    });


    describe("WithdrawEths Validations", function () {

        it("Should revert if caller is not an owner", async function () {
            await expect(ownersContract.connect(nonOwner).claimEth()).to.be.revertedWith("Not_an_owner");
        });

        it("Should revert if owner tries to withdraw more ethers than available", async function () {

            await ownersContract.updateBalances(owner.address, 0, 50);

            await expect(ownersContract.connect(owner).withdrawEth(100)).to.be.revertedWith("Insufficient_balance");
        });
        
        it("Should allow owner to withdraw ethers successfully", async function () {
            const amountToSend = ethers.utils.parseEther("3000");
            await owner.sendTransaction({ to: ownersContract.address, value: amountToSend });

            await ownersContract.updateBalances(owner.address, 0, 100);
            const initialBalance = await ethers.provider.getBalance(owner.address);
            const initialEthsOfOwnerAllowedToWithdraw = (await ownersContract.getOwner(owner.address)).ethToClaim;

            const tx = await ownersContract.connect(owner).withdrawEth(50);
            const receipt = await tx.wait();
            const gasUsed = receipt.gasUsed.mul(receipt.effectiveGasPrice);

            const remainingEthsOfOwnerAllowedToWithdraw = (await ownersContract.getOwner(owner.address)).ethToClaim;

            expect(initialEthsOfOwnerAllowedToWithdraw).to.be.greaterThan(remainingEthsOfOwnerAllowedToWithdraw);

            expect(await ethers.provider.getBalance(owner.address)).to.be.above(initialBalance.sub(gasUsed));
        });
    });





});

