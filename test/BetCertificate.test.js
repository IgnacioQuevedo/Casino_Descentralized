// const { expect } = require("chai");
// const { ethers } = require("hardhat");

// describe("BetCertificate", function () {
//   let BetCertificate;
//   let betCertificate;
//   let owner;
//   let bettingContract;
//   let addr1;
//   let addr2;

//   beforeEach(async function () {
//     BetCertificate = await ethers.getContractFactory("BetCertificate");
//     [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
//     betCertificate = await BetCertificate.deploy("BetCert", "BC", "https://example.com/", bettingContract.address);
//     await betCertificate.deployed();
//   });

//   describe("Deployment", function () {
//     it("Should deploy BetCertificate", async function () {
//       const name = "BetCertificate";
//       const symbol = "BC";
//       const tokenURI = "https://ipfs.io/ipfs/QmZ";
//       const [bettingContract] = await ethers.getSigners();

//       betCertificate = await ethers.deployContract("BetCertificate", [name, symbol, tokenURI, bettingContract.address], {});
//     });
//   });

//   describe("Getters", function () {
//     it("Should return the correct name", async function () {
//       expect(await betCertificate.name()).to.equal("BetCert");
//     });

//     it("Should return the correct symbol", async function () {
//       expect(await betCertificate.symbol()).to.equal("BC");
//     });

//     it("Should return the correct tokenURI", async function () {
//       expect(await betCertificate.tokenURI()).to.equal("https://example.com/");
//     });

//     it("Should return the correct bettingContract address", async function () {
//       expect(await betCertificate.bettingContract()).to.equal(bettingContract.address);
//     });

//     it("Should return the correct totalSupply", async function () {
//       expect(await betCertificate.totalSupply()).to.equal(0);
//     });

//     it("Should return the correct balance for an address", async function () {
//       expect(await betCertificate.balanceOf(addr1.address)).to.equal(0);
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       expect(await betCertificate.balanceOf(addr1.address)).to.equal(1);
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       expect(await betCertificate.balanceOf(addr1.address)).to.equal(2);
//     });

//     it("Should return the correct owner for a token ID", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       expect(await betCertificate.ownerOf(1)).to.equal(addr1.address);
//     });

//     it("Should return the correct allowance for a token ID", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       await betCertificate.connect(addr1).approve(addr2.address, 1);
//       expect(await betCertificate.allowance(1)).to.equal(addr2.address);
//     });

//     it("Should return the correct operator approval", async function () {
//       await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
//       expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(true);
//     });

//     it("Should return the correct bet metadata", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       const metadata = await betCertificate.getBetMetadata(1);
//       expect(metadata.amount).to.equal(100);
//       expect(metadata.epoch).to.equal(1628502000);
//       expect(metadata.result).to.equal(1);
//     });

//     it("Should return the correct current token ID", async function () {
//       expect(await betCertificate.currentTokenID()).to.equal(0);
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       expect(await betCertificate.currentTokenID()).to.equal(1);
//     });
//   });

//   describe("Mappings", function () {
//     it("Should correctly initialize mappings", async function () {
//       expect(await betCertificate.totalSupply()).to.equal(0);
//       expect(await betCertificate.balances(addr1.address)).to.equal(0);
//       await expect(betCertificate.ownerOf(1)).to.be.revertedWith("Invalid token ID");
//     });

//     it("Should correctly update balances mapping when minting a token", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       expect(await betCertificate.balances(addr1.address)).to.equal(1);
//       expect(await betCertificate.ownerOf(1)).to.equal(addr1.address);
//     });

//     it("Should correctly update balances mapping when transferring a token", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       await betCertificate.connect(addr1).transfer(addr2.address, 1);
//       expect(await betCertificate.balances(addr1.address)).to.equal(0);
//       expect(await betCertificate.balances(addr2.address)).to.equal(1);
//       expect(await betCertificate.ownerOf(1)).to.equal(addr2.address);
//     });
//   });

//   describe("Approvals", function () {
//     beforeEach(async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//     });

//     it("Should approve an address to transfer a token", async function () {
//       await betCertificate.connect(addr1).approve(addr2.address, 1);
//       expect(await betCertificate.allowance(1)).to.equal(addr2.address);
//     });

//     it("Should set operator approvals", async function () {
//       await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
//       expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(true);
//     });

//     it("Should revoke operator approvals", async function () {
//       await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
//       await betCertificate.connect(addr1).setApprovalForAll(addr2.address, false);
//       expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(false);
//     });
//   });

//   describe("Metadata", function () {
//     beforeEach(async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//     });

//     it("Should get bet metadata", async function () {
//       const metadata = await betCertificate.getBetMetadata(1);
//       expect(metadata.amount).to.equal(100);
//       expect(metadata.epoch).to.equal(1628502000);
//       expect(metadata.result).to.equal(1);
//     });
//   });

//   describe("Burn", function () {
//     beforeEach(async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//     });

//     it("Should burn a token", async function () {
//       await betCertificate.connect(bettingContract).burn(1);
//       expect(await betCertificate.totalSupply()).to.equal(0);
//       expect(await betCertificate.balances(addr1.address)).to.equal(0);
//       await expect(betCertificate.ownerOf(1)).to.be.revertedWith("Invalid token ID");
//     });
//   });

//   describe("Reverts", function () {
//     it("Should revert if minting from non-betting contract", async function () {
//       await expect(betCertificate.mint(addr1.address, 100, 1628502000, 1)).to.be.revertedWith("Only betting contract can mint");
//     });

//     it("Should revert if minting to address zero", async function () {
//       await expect(betCertificate.connect(bettingContract).mint(ethers.constants.AddressZero, 100, 1628502000, 1)).to.be.revertedWith("Invalid address");
//     });

//     it("Should revert if minting with amount zero", async function () {
//       await expect(betCertificate.connect(bettingContract).mint(addr1.address, 0, 1628502000, 1)).to.be.revertedWith("Invalid amount");
//     });

//     it("Should revert if minting with unresolved bet", async function () {
//       await expect(betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 0)).to.be.revertedWith("Bet not resolved");
//     });

//     it("Should revert if transferring from non-owner", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       await expect(betCertificate.connect(addr2).transfer(addr1.address, 1)).to.be.revertedWith("Caller is not the owner");
//     });

//     it("Should revert if transferring to address zero", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       await expect(betCertificate.connect(addr1).transfer(ethers.constants.AddressZero, 1)).to.be.revertedWith("Invalid address");
//     });

//     it("Should revert if approving invalid token ID", async function () {
//       await expect(betCertificate.connect(addr1).approve(addr2.address, 2)).to.be.revertedWith("Invalid token ID");
//     });

//     it("Should revert if burning by non-betting contract", async function () {
//       await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
//       await expect(betCertificate.burn(1)).to.be.revertedWith("Only betting contract can burn");
//     });

//     it("Should revert if burning invalid token ID", async function () {
//       await expect(betCertificate.connect(bettingContract).burn(2)).to.be.revertedWith("Invalid token ID");
//     });
//   });
// });
