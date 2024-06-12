const { ethers } = require("hardhat");
const { expect } = require("chai");


describe("Galeon Tests ", function() {


    describe("Galeon Deployment", function() {


        it("Given correct values, Galeon should deploy", async function() {

            const _name = "Galeon";
            const _symbol = "GAL";
            const [_ownersContract] = await ethers.getSigners();

            await ethers.deployContract("Galeon", [_name, _symbol, _ownersContract.address]);
        
        });

        it("Given incorrect values, Galeon should not deploy", async function() {

            const _name = "Galeon";
            const _symbol = "GAL";
            const [_ownersContract] = await ethers.getSigners();

            await expect(ethers.deployContract("Galeon",["",_symbol,_ownersContract.address],{})).to.be.revertedWith("Token name must not be empty");
            await expect(ethers.deployContract("Galeon",[_name,"G",_ownersContract.address],{})).to.be.revertedWith("Token Symbol must be greater than 2 characters");
            await expect( ethers.deployContract("Galeon",[_name,_symbol,"0x0000000000000000000000000000000000000000"],{})).to.be.revertedWith("Address of owner contract must be correct");
        });

    });

    describe("Name validations", function(){


        it("Name should be get", async function(){

            const nameReturnExpected = "Galeon";

            const _symbol = "GAL";
            const [_ownersContract] = await ethers.getSigners();

            const galeonContract = await ethers.deployContract("Galeon",[nameReturnExpected,_symbol,_ownersContract.address],{});

            expect(await galeonContract.name()).to.equal(nameReturnExpected);




        });




    });
















});