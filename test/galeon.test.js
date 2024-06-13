const { ethers } = require("hardhat");
const { expect } = require("chai");


describe("Galeon Tests ", function () {

    const _name = "Galeon";
    const _symbol = "GAL";
    var _ownersContract;
    var galeonContract;

    beforeEach(async function () {
        [_ownersContract] = await ethers.getSigners();
        galeonContract = await ethers.deployContract("Galeon", [_name, _symbol, _ownersContract.address]);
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

    describe("Name Validations", function () {

        it("Name value should be get", async function () {

            const expectedNameReturn = "Galeon";

            expect(await galeonContract.name()).to.be.equal(expectedNameReturn);
        });
    });

    describe("Symbol Validations", function () {
        it("Symbol value should be get", async function () {

            const expectedSymbolReturn = _symbol;

            expect(await galeonContract.symbol()).to.be.equal(expectedSymbolReturn)
        });
    });


    describe("Decimals Validations", function () {

        it("Decimal value should be get", async function () {
            expect(await galeonContract.decimals()) != undefined
        });


        it("Decimal value is 18", async function () {

            const decimalNumber = 18;

            expect(await galeonContract.decimals()).to.be.equal(decimalNumber);
        });
    });


    describe("Total Supply Validations", function () {

        it("Total supply must be get", async function () {
            expect(await galeonContract.totalSupply()).to.be.equals(0);
        });

    });

    describe("BalanceOf Validations", function () {


        it("BalanceOf an account should be get", async function () {


            const [owner] = await ethers.getSigners();

            var balanceOfResult = await galeonContract.balanceOf(owner.address);

            expect(balanceOfResult).to.be.equals(0);
        });
    })

    describe("Allowance Validations", function () {


        it("Allowance of an account should be set and get", async function () {

            const [owner, spender] = await ethers.getSigners();
            const amountAllowedToSpent = 1000;
            await galeonContract.setAllowance(owner.address, spender.address, 1000);

            const allowanceObtained = await galeonContract.allowance(owner.address, spender.address);

            expect(allowanceObtained).to.be.equals(amountAllowedToSpent);
        });
    });

    describe("MintPrice Validations",function(){

        it("Mint price should be get", async function () {

            expect(await galeonContract.mintPrice()).to.be.equals(0);
        });

        it("Mint price should be set", async function () {

            await galeonContract.setMintPrice(10);

            expect(await galeonContract.mintPrice()).to.be.equals(10);
        });

        it("if Mint price is set to 0, it should be reverted", async function () {

            await expect(galeonContract.setMintPrice(0)).to.be.revertedWith("Invalid_mint_price");
        });

        it("Trying to set mint price by non owner should be reverted", async function () {

            const [owner,nonOwner] = await ethers.getSigners();

            await expect(galeonContract.connect(_).setMintPrice(10)).to.be.revertedWith("Ownable: caller is not the owner");
        });
    });

    describe("WithrawFee Validations",function(){

        it("WithrawFee should be get", async function () {

            expect(await galeonContract.withrawFee()).to.be.equals(0);
        });

        it("WithrawFee amount should be get", async function () {

            expect(await galeonContract.withrawFeesAmount()).to.be.equals(0);
        });
    });







    


















});