const { ethers } = require("hardhat");
const { expect } = require("chai");

describe("OwnersContract Tests", function () {




    describe("OwnersContract Deployment", function () {

        it("Deploying OwnersContract", async function () {

            const [bettingContract, galeonContract] = await ethers.getSigners();

            const OwnersContract = await ethers.getContractFactory("OwnersContract");
            const ownersContract = await OwnersContract.deploy(bettingContract.address, galeonContract.address);
            expect(ownersContract.address).to.not.be.undefined;
        });

        it("Given incorrect values, OwnersContract should not deploy", async function () {
            const OwnersContract = await ethers.getContractFactory("OwnersContract");

            [bettingContract, galeonContract] = await ethers.getSigners();

            await expect(OwnersContract.deploy(ethers.constants.AddressZero, galeonContract.address)).to.be.revertedWith("Invalid_betting_address");
            await expect(OwnersContract.deploy(bettingContract.address, ethers.constants.AddressZero)).to.be.revertedWith("Invalid_galeon_address");

        });

    });

    describe("OwnersCount Validations", async function () {

        it("Owners count should be get", async function () {
            const [bettingContract, galeonContract] = await ethers.getSigners();

            const OwnersContract = await ethers.getContractFactory("OwnersContract");
            const ownersContract = await OwnersContract.deploy(bettingContract.address, galeonContract.address);

            expect(await ownersContract.ownersCount()).to.be.equal(1);
        });
    });
});


