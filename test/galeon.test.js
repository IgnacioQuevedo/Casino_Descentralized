// const { ethers } = require("hardhat");
// const { expect } = require("chai");

// describe("Galeon Tests", function () {
//     const _name = "Galeon";
//     const _symbol = "GAL";
//     let _ownersContract;
//     let galeonContract;
//     let owner, addr1, addr2, nonOwner;

//     beforeEach(async function () {
//         [owner, addr1, addr2, nonOwner] = await ethers.getSigners();
//         _ownersContract = owner;
//         galeonContract = await ethers.deployContract("Galeon", [_name, _symbol, _ownersContract.address]);
//     });

//     describe("Galeon Deployment", function () {
//         it("Given correct values, Galeon should deploy", async function () {
//             expect(await galeonContract.name()).to.equal(_name);
//             expect(await galeonContract.symbol()).to.equal(_symbol);
//             expect(await galeonContract.owner()).to.equal(_ownersContract.address);
//         });

//         it("Given incorrect values, Galeon should not deploy", async function () {
//             await expect(ethers.deployContract("Galeon", ["", _symbol, _ownersContract.address], {})).to.be.revertedWith("Token name must not be empty");
//             await expect(ethers.deployContract("Galeon", [_name, "G", _ownersContract.address], {})).to.be.revertedWith("Token Symbol must be greater than 2 characters");
//             await expect(ethers.deployContract("Galeon", [_name, _symbol, "0x0000000000000000000000000000000000000000"], {})).to.be.revertedWith("Address of owner contract must be correct");
//         });
//     });

//     describe("Name Validations", function () {
//         it("Name value should be get", async function () {
//             const expectedNameReturn = "Galeon";
//             expect(await galeonContract.name()).to.be.equal(expectedNameReturn);
//         });
//     });

//     describe("Symbol Validations", function () {
//         it("Symbol value should be get", async function () {
//             const expectedSymbolReturn = _symbol;
//             expect(await galeonContract.symbol()).to.be.equal(expectedSymbolReturn);
//         });
//     });

//     describe("Decimals Validations", function () {
//         it("Decimal value should be get", async function () {
//             expect(await galeonContract.decimals()).to.not.be.undefined;
//         });

//         it("Decimal value is 18", async function () {
//             const decimalNumber = 18;
//             expect(await galeonContract.decimals()).to.be.equal(decimalNumber);
//         });
//     });

//     describe("Total Supply Validations", function () {
//         it("Total supply must be get", async function () {
//             expect(await galeonContract.totalSupply()).to.be.equals(0);
//         });
//     });

//     describe("BalanceOf Validations", function () {
//         it("BalanceOf an account should be get", async function () {
//             var balanceOfResult = await galeonContract.balanceOf(owner.address);
//             expect(balanceOfResult).to.be.equals(0);
//         });
//     });

//     describe("Allowance Validations", function () {
//         it("Allowance of an account should be set and get", async function () {
//             const amountAllowedToSpent = 1000;
//             await galeonContract.setAllowance(owner.address, addr1.address, 1000);

//             const allowanceObtained = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowanceObtained).to.be.equals(amountAllowedToSpent);
//         });
//     });

//     describe("MintPrice Validations", function () {
//         it("Mint price should be get", async function () {
//             expect(await galeonContract.mintPrice()).to.be.equals(0);
//         });

//         it("Mint price should be set", async function () {
//             await galeonContract.setMintPrice(10);
//             expect(await galeonContract.mintPrice()).to.be.equals(10);
//         });

//         it("if Mint price is set to 0, it should be reverted", async function () {
//             await expect(galeonContract.setMintPrice(0)).to.be.revertedWith("Invalid_mint_price");
//         });

//         it("Trying to set mint price by non owner should be reverted", async function () {
//             await expect(galeonContract.connect(nonOwner).setMintPrice(10)).to.be.revertedWith("Not_authorized");
//         });
//     });


//     describe("Redeem Validations", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.connect(owner).mint(100, { value: 100 });
//             await galeonContract.setWithrawFee(100); 
//         });

//         it("Should redeem tokens for ether", async function () {
//             const initialBalance = await ethers.provider.getBalance(owner.address);

//             await galeonContract.redeem(50);

//             const finalBalance = await ethers.provider.getBalance(owner.address);
//             expect(finalBalance).to.be.above(initialBalance);
//         });

//         it("Should fail if amount to redeem is zero and balance is zero", async function () {
//             await expect(
//                 galeonContract.connect(addr1).redeem(0)
//             ).to.be.revertedWith("Zero_balance");
//         });

//         it("Should fail if balance is insufficient", async function () {
//             await expect(
//                 galeonContract.connect(addr1).redeem(1)
//             ).to.be.revertedWith("Insufficient_balance");
//         });
//     });

//     describe("withdrawFeeAmount", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.connect(owner).mint(100, { value: 100 });
//             await galeonContract.setWithrawFee(100); 
//             await galeonContract.redeem(50);
//         });

//         it("Should allow owner to withdraw fees", async function () {
//             await galeonContract.withdrawFeeAmount();
//             const feeAmount = await galeonContract.withrawFeesAmount();
//             expect(feeAmount).to.equal(0);
//         });

//         it("Should fail if non-owner tries to withdraw fees", async function () {
//             await expect(galeonContract.connect(nonOwner).withdrawFeeAmount()).to.be.revertedWith("Not_authorized");
//         });

//         it("Should fail if there are no fees to withdraw", async function () {
//             await galeonContract.withdrawFeeAmount(); // withdraw all fees first
//             await expect(galeonContract.withdrawFeeAmount()).to.be.revertedWith("No_fees_to_withdraw");
//         });
//     });

//     describe("WithrawFee Validations", function () {
//         it("WithrawFee should be get", async function () {
//             expect(await galeonContract.withrawFee()).to.be.equals(0);
//         });

//         it("WithrawFee amount should be get", async function () {
//             expect(await galeonContract.withrawFeesAmount()).to.be.equals(0);
//         });

//         it("WithrawFee should be set", async function () {
//             await galeonContract.setWithrawFee(100);
//             expect(await galeonContract.withrawFee()).to.be.equals(100);
//         });

//         it("if WithrawFee is set to more than MAX_WITHDRAW_FEE, it should be reverted", async function () {
//             await expect(galeonContract.setWithrawFee(201)).to.be.revertedWith("Invalid_withdraw_fee");
//         });

//         it("Trying to set WithrawFee by non owner should be reverted", async function () {
//             await expect(galeonContract.connect(nonOwner).setWithrawFee(100)).to.be.revertedWith("Not_authorized");
//         });
//     });

       
//     describe("Transfer Validations", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.mint(100, { value: 100 });
//         });

//         it("Should transfer tokens between accounts", async function () {
//             await galeonContract.transfer(addr1.address, 50);

//             expect(await galeonContract.balanceOf(owner.address)).to.equal(50);
//             expect(await galeonContract.balanceOf(addr1.address)).to.equal(50);
//         });

//         it("Should fail if sender does not have enough balance", async function () {
//             await expect(
//                 galeonContract.connect(addr1).transfer(owner.address, 1)
//             ).to.be.revertedWith("Insufficient_balance");
//         });

//         it("Should fail if recipient is the zero address", async function () {
//             await expect(
//                 galeonContract.transfer(ethers.constants.AddressZero, 50)
//             ).to.be.revertedWith("Invalid_address");
//         });

//         it("Should fail if value is zero", async function () {
//             await expect(
//                 galeonContract.transfer(addr1.address, 0)
//             ).to.be.revertedWith("Invalid_value");
//         });

//         it("Should fail if sender is sending tokens to themselves", async function () {
//             await expect(
//                 galeonContract.transfer(owner.address, 50)
//             ).to.be.revertedWith("Invalid_recipient");
//         });
//     });

// });
