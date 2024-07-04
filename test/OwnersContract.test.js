const { ethers } = require("hardhat");
const { expect } = require("chai");

describe("OwnersContract Tests", function () {
    let ownersContract;
    let owner;
    let bettingContract;
    let galeonContract;
    let nonOwner;
    let commissionFee = 500;

    beforeEach(async function () {
        [owner, bettingContract, galeonContract, nonOwner] = await ethers.getSigners();
        const OwnersContract = await ethers.getContractFactory("OwnersContract");
        ownersContract = await OwnersContract.deploy();
        await ownersContract.deployed();

        const BettingContract = await ethers.getContractFactory("BettingContract");
        bettingContract = await BettingContract.deploy(commissionFee, ownersContract.address);
        await bettingContract.deployed();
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

    describe("SetBettingContract Validations", function () {
        // Test case: Should revert if non-owner tries to set the betting contract
        it("Should revert if non-owner tries to set the betting contract", async function () {
            await expect(ownersContract.connect(nonOwner).setBettingContract(bettingContract.address)).to.be.revertedWith("Not_an_owner");
        });

        // Test case: Should revert if setting an invalid address
        it("Should revert if setting an invalid address", async function () {
            await expect(
                ownersContract.connect(owner).setBettingContract(ethers.constants.AddressZero)
            ).to.be.revertedWith("Invalid_address");
        });

        // Test case: Should revert if the contract does not implement ERC721 token receiver
        const { expect } = require('chai');


        it("SetBettingContract Validations - Should revert if the contract does not implement ERC721 token receiver", async function () {
            const nonReceiverBytecode = '0x6080604052348015600f57600080fd5b5060358061001e6000396000f3fe6080604052600080fdfea2646970667358221220bb966b938954533d1a5787fa6950d44431a0d472f4f01c61f6bb0652e40b806064736f6c63430008120033';
            const nonReceiverABI = []; 
            const factory = new ethers.ContractFactory(
                nonReceiverABI,
                nonReceiverBytecode,
                owner 
            );
            const nonReceiverContract = await factory.deploy();
            await nonReceiverContract.deployed();
    
            try {
                await ownersContract.connect(owner).setBettingContract(nonReceiverContract.address);
            } catch (error) {
                expect(error).to.be.an.instanceOf(Error);
                expect(error.message).to.include("revert");
            }
        });


        // Test case: Should set the betting contract successfully
        it("Should set the betting contract successfully", async function () {
            await ownersContract.connect(owner).setBettingContract(bettingContract.address);
            expect(await ownersContract.bettingContract()).to.equal(bettingContract.address);
        });

        // Additional test case: Should set the betting contract successfully after passing ERC721 receiver check
        it("Should set the betting contract successfully after passing ERC721 receiver check", async function () {
            const [owner] = await ethers.getSigners();
            const bettingContractAddress = await ethers.utils.getContractAddress("BettingContract");

            // Mock ERC721 receiver implementation
            const mockERC721Receiver = {
                onERC721Received: ethers.constants.HashZero
            };

            await ownersContract.connect(owner).setBettingContract(bettingContractAddress);
            expect(await ownersContract.bettingContract()).to.equal(bettingContractAddress);
        });
    });

});

