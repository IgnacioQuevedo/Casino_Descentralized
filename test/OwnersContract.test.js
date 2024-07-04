const { ethers } = require("hardhat");
const { expect } = require("chai");

describe("OwnersContract Tests", function () {
    let ownersContract;
    let owner;
    let bettingContract;
    let galeonContract;
    let nonOwner;

    beforeEach(async function () {
        [owner, bettingContract, galeonContract, nonOwner] = await ethers.getSigners();
        const OwnersContract = await ethers.getContractFactory("OwnersContract");
        ownersContract = await OwnersContract.deploy();
        await ownersContract.deployed();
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



    });
});

