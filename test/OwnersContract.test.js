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

    });


});


// it("Given incorrect values, OwnersContract should not deploy", async function () {
//     const OwnersContract = await ethers.getContractFactory("Galeon");
    
//     [bettingContract, _galeonContract] = await ethers.getSigners();

//     await expect(OwnersContract.deploy(address(0), _galeonContract )).to.be.revertedWith("Invalid_betting_address");
//     await expect(OwnersContract.deploy(bettingContract, address(0))).to.be.revertedWith("Invalid_galeon_address");
   
// });