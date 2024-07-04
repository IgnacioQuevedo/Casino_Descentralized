const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BetCertificate", function () {
    let BetCertificate;
    let betCertificate;
    let owner;
    let bettingContract;
    let addr1;
    let addr2;

    beforeEach(async function () {
        BetCertificate = await ethers.getContractFactory("BetCertificate");
        [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
        betCertificate = await BetCertificate.deploy("BetCert", "BC", "https://example.com/", bettingContract.address);
        await betCertificate.deployed();
    });

    describe("Deployment", function () {
        it("Should set the correct initial values", async function () {
            expect(await betCertificate.name()).to.equal("BetCert");
            expect(await betCertificate.symbol()).to.equal("BC");
            expect(await betCertificate.tokenURI()).to.equal("https://example.com/");
            expect(await betCertificate.bettingContract()).to.equal(bettingContract.address);
            expect(await betCertificate.totalSupply()).to.equal(0);
        });
    });

    describe("Getters", function () {
        it("Should return the correct values", async function () {
            expect(await betCertificate.name()).to.equal("BetCert");
            expect(await betCertificate.symbol()).to.equal("BC");
            expect(await betCertificate.tokenURI()).to.equal("https://example.com/");
            expect(await betCertificate.bettingContract()).to.equal(bettingContract.address);
            expect(await betCertificate.totalSupply()).to.equal(0);
        });
    });

    describe("Mint", function () {
        it("Should mint a new token correctly", async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
            expect(await betCertificate.totalSupply()).to.equal(1);
            expect(await betCertificate.balanceOf(addr1.address)).to.equal(1);
            expect(await betCertificate.ownerOf(1)).to.equal(addr1.address);
            const metadata = await betCertificate.getBetMetadata(1);
            expect(metadata.amount).to.equal(100);
            expect(metadata.epoch).to.equal(1628502000);
            expect(metadata.result).to.equal(1);
        });

        it("Should revert if called by non-betting contract", async function () {
            await expect(betCertificate.mint(addr1.address, 100, 1628502000, 1)).to.be.revertedWith("Only_Betting_Contract");
        });

        it("Should revert if minting to address zero", async function () {
            await expect(betCertificate.connect(bettingContract).mint(ethers.constants.AddressZero, 100, 1628502000, 1)).to.be.revertedWith("Invalid_to");
        });

        it("Should revert if minting with amount zero", async function () {
            await expect(betCertificate.connect(bettingContract).mint(addr1.address, 0, 1628502000, 1)).to.be.revertedWith("Invalid_amount");
        });

        it("Should revert if minting with unresolved bet", async function () {
            await expect(betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 0)).to.be.revertedWith("Bet_not_resolved");
        });
    });

    describe("Approvals", function () {
        beforeEach(async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
        });

        it("Should approve an address to transfer a token", async function () {
            await betCertificate.connect(addr1).approve(addr2.address, 1);
            expect(await betCertificate.allowance(1)).to.equal(addr2.address);
        });

        it("Should revert if approving invalid token ID", async function () {
            await expect(betCertificate.connect(addr1).approve(addr2.address, 2)).to.be.revertedWith("Invalid_tokenId");
        });

        it("Should set and revoke operator approvals", async function () {
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
            expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(true);
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, false);
            expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(false);
        });
    });

    describe("Burn", function () {
        beforeEach(async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
        });
        it("Should burn a token correctly", async function () {
            await betCertificate.connect(bettingContract).burn(1);
            expect(await betCertificate.totalSupply()).to.equal(0);
            expect(await betCertificate.balanceOf(addr1.address)).to.equal(0);
        });

        it("Should revert if burning by non-betting contract", async function () {
            await expect(betCertificate.burn(1)).to.be.revertedWith("Only_Betting_Contract");
        });

        it("Should revert if burning invalid token ID", async function () {
            await expect(betCertificate.connect(bettingContract).burn(2)).to.be.revertedWith("Invalid_tokenId");
        });
    });
    describe("Safe Transfer", function () {
        beforeEach(async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
        });
    
        it("Should revert if _tokenId is not valid", async function () {
            await expect(betCertificate.safeTransfer(addr2.address, 2)).to.be.revertedWith("Invalid_tokenId");
        });
    
        it("Should revert if _to is the zero address", async function () {
            await expect(betCertificate.connect(addr1).safeTransfer(ethers.constants.AddressZero, 1)).to.be.revertedWith("Invalid_address");
        });
    
        it("Should revert if the sender is not the owner", async function () {
            await expect(betCertificate.connect(addr2).safeTransfer(addr2.address, 1)).to.be.revertedWith("Not_the_owner");
        });
    
        it("Should transfer a token correctly", async function () {
            await betCertificate.connect(addr1).safeTransfer(addr2.address, 1);
            expect(await betCertificate.ownerOf(1)).to.equal(addr2.address);
            expect(await betCertificate.balanceOf(addr1.address)).to.equal(0);
            expect(await betCertificate.balanceOf(addr2.address)).to.equal(1);
        });
    });
    describe("Safe Transfer From", function () {
        beforeEach(async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
        });
    
        it("Should revert if _tokenId is not valid", async function () {
            await expect(betCertificate.safeTransferFrom(addr1.address, addr2.address, 2)).to.be.revertedWith("Invalid_tokenId");
        });
    
        it("Should revert if _to is the zero address", async function () {
            await expect(betCertificate.connect(addr2).safeTransferFrom(addr1.address, ethers.constants.AddressZero, 1)).to.be.revertedWith("Invalid_address");
        });
    
        it("Should revert if _from is not the owner", async function () {
            await expect(betCertificate.connect(addr2).safeTransferFrom(addr2.address, addr1.address, 1)).to.be.revertedWith("Not_the_owner");
        });
    
        it("Should revert if sender is not authorized", async function () {
            await betCertificate.connect(addr1).approve(ethers.constants.AddressZero, 1); // Remove any existing approval
            await expect(betCertificate.connect(addr2).safeTransferFrom(addr1.address, addr2.address, 1)).to.be.revertedWith("Not_authorized");
        });
    
        it("Should transfer a token correctly", async function () {
            await betCertificate.connect(addr1).approve(addr2.address, 1);
            await betCertificate.connect(addr2).safeTransferFrom(addr1.address, addr2.address, 1);
            expect(await betCertificate.ownerOf(1)).to.equal(addr2.address);
            expect(await betCertificate.balanceOf(addr1.address)).to.equal(0);
            expect(await betCertificate.balanceOf(addr2.address)).to.equal(1);
        });
    });
    describe("Set Approval For All", function () {
        beforeEach(async function () {
            // No need to mint tokens for these tests as we're testing operator approvals
        });
    
        it("Should revert if _operator is the zero address", async function () {
            await expect(betCertificate.connect(addr1).setApprovalForAll(ethers.constants.AddressZero, true)).to.be.revertedWith("Invalid_Operator");
        });
    
        it("Should set operator approvals", async function () {
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
            expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(true);
        });
    
        it("Should revoke operator approvals", async function () {
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, false);
            expect(await betCertificate.operator(addr1.address, addr2.address)).to.equal(false);
        });
    
        it("Should allow an approved operator to transfer tokens", async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
            await betCertificate.connect(addr2).safeTransferFrom(addr1.address, addr2.address, 1);
            expect(await betCertificate.ownerOf(1)).to.equal(addr2.address);
        });
    
        it("Should revert if operator approval is revoked", async function () {
            await betCertificate.connect(bettingContract).mint(addr1.address, 100, 1628502000, 1);
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, true);
            await betCertificate.connect(addr1).setApprovalForAll(addr2.address, false);
            await expect(betCertificate.connect(addr2).safeTransferFrom(addr1.address, addr2.address, 1)).to.be.revertedWith("Not_authorized");
        });
    });    
});
