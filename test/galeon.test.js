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



    });
















});