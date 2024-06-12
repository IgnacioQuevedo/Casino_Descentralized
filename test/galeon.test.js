const { ethers } = require("hardhat");
const { expect } = require("chai");


describe("Galeon Tests ", function () {

    const _name = "Galeon";
    const _symbol = "GAL";
    var _ownersContract;

    beforeEach(async function () {
        [_ownersContract] = await ethers.getSigners();
        await ethers.deployContract("Galeon", [_name, _symbol, _ownersContract.address]);
    })


    describe("Galeon Deployment", function () {

        it("Given correct values, Galeon should deploy", async function () {
        });

        it("Given incorrect values, Galeon should not deploy", async function () {
            await expect(ethers.deployContract("Galeon", ["", _symbol, _ownersContract.address], {})).to.be.revertedWith("Token name must not be empty");
            await expect(ethers.deployContract("Galeon", [_name, "G", _ownersContract.address], {})).to.be.revertedWith("Token Symbol must be greater than 2 characters");
            await expect(ethers.deployContract("Galeon", [_name, _symbol, "0x0000000000000000000000000000000000000000"], {})).to.be.revertedWith("Address of owner contract must be correct");
        });

    });

    describe("Name validations", function () {

        it("Name should be get", async function () {

            const nameReturnExpected = "Galeon";
            
            const galeonContract = await ethers.deployContract("Galeon", [nameReturnExpected, _symbol, _ownersContract.address], {});

            expect(await galeonContract.name()).to.equal(nameReturnExpected);
        });
    });
















});