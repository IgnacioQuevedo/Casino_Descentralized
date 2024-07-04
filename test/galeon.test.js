// const { ethers } = require("hardhat");
// const { expect } = require("chai");

// describe("Galeon Tests", function () {
//     const _name = "Galeon";
//     const _symbol = "GAL";
//     let galeonContract;
//     let ownersContract;
//     let owner, addr1, addr2, nonOwner;

//     beforeEach(async function () {
//         [owner, addr1, addr2, nonOwner] = await ethers.getSigners();

//         const OwnersContract = await ethers.getContractFactory("OwnersContract");
//         ownersContract = await OwnersContract.deploy();
//         await ownersContract.deployed();

//         const Galeon = await ethers.getContractFactory("Galeon");
//         galeonContract = await Galeon.deploy(_name, _symbol, ownersContract.address);
//         await galeonContract.deployed();


//     });

//     describe("Galeon Deployment", function () {
//         it("Given correct values, Galeon should deploy", async function () {
//             expect(await galeonContract.name()).to.equal(_name);
//             expect(await galeonContract.symbol()).to.equal(_symbol);
//             expect(await galeonContract.ownersContractAddress()).to.equal(ownersContract.address);
//         });

//         it("Given incorrect values, Galeon should not deploy", async function () {
//             const Galeon = await ethers.getContractFactory("Galeon");
//             await expect(Galeon.deploy("", _symbol, ownersContract.address)).to.be.revertedWith("Token name must not be empty");
//             await expect(Galeon.deploy(_name, "G", ownersContract.address)).to.be.revertedWith("Token Symbol must be greater than 2 characters");
//             await expect(Galeon.deploy(_name, _symbol, ethers.constants.AddressZero)).to.be.revertedWith("Invalid_owners_contract_address");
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
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.mint(100, { value: 100 });
//         });

//         it("Allowance of an account should be set and get", async function () {
//             const amountAllowedToSpend = 50;
//             await galeonContract.approve(addr1.address, amountAllowedToSpend);

//             const allowanceObtained = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowanceObtained).to.be.equals(amountAllowedToSpend);
//         });

//         it("Allowance should be revoked", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             await galeonContract.approve(addr1.address, 0);

//             const allowanceObtained = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowanceObtained).to.be.equals(0);
//         });

//         it("Should emit Approval event on successful approval", async function () {
//             await expect(galeonContract.approve(addr1.address, 50))
//                 .to.emit(galeonContract, "Approval")
//                 .withArgs(owner.address, addr1.address, 50);
//         });

//         it("Should revert if spender is address zero", async function () {
//             await expect(galeonContract.approve(ethers.constants.AddressZero, 50)).to.be.revertedWith("Invalid_address");
//         });

//         it("Should allow setting allowance to zero", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             await galeonContract.approve(addr1.address, 0);
//             const allowanceObtained = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowanceObtained).to.be.equals(0);
//         });
//     });

//     describe("Mint Validations", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//         });

//         it("Should mint tokens successfully when value sent is equal to the total cost", async function () {
//             await galeonContract.mint(100, { value: 100 });
//             expect(await galeonContract.totalSupply()).to.equal(100);
//             expect(await galeonContract.balanceOf(owner.address)).to.equal(100);
//         });

//         it("Should emit Transfer event on successful mint", async function () {
//             await expect(galeonContract.mint(100, { value: 100 }))
//                 .to.emit(galeonContract, "Transfer")
//                 .withArgs(ethers.constants.AddressZero, owner.address, 100);
//         });

//         it("Should revert if mint price is zero", async function () {
//             await expect(galeonContract.setMintPrice(0)).to.be.revertedWith("Invalid_mint_price");
//         });

//         it("Should revert if value sent is less than the total cost", async function () {
//             await expect(galeonContract.mint(100, { value: 50 })).to.be.revertedWith("Insufficient_value");
//         });

//         it("Should revert if minting amount is zero", async function () {
//             await expect(galeonContract.mint(0, { value: 0 })).to.be.revertedWith("Invalid_amount");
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
//             const tx = await galeonContract.redeem(50);
//             const receipt = await tx.wait();
//             const gasUsed = receipt.gasUsed.mul(receipt.effectiveGasPrice);
//             const finalBalance = await ethers.provider.getBalance(owner.address);
//             expect(finalBalance).to.be.above(initialBalance.sub(gasUsed));
//         });

//         it("Should redeem all tokens when amount is zero", async function () {
//             const initialBalance = await ethers.provider.getBalance(owner.address);
//             const tx = await galeonContract.redeem(0);
//             const receipt = await tx.wait();
//             const gasUsed = receipt.gasUsed.mul(receipt.effectiveGasPrice);
//             const finalBalance = await ethers.provider.getBalance(owner.address);

//             expect(await galeonContract.balanceOf(owner.address)).to.equal(0);

//             expect(finalBalance).to.be.above(initialBalance.sub(gasUsed));
//         });

//         it("Should fail if amount to redeem is zero and balance is zero", async function () {
//             await expect(galeonContract.connect(addr1).redeem(0)).to.be.revertedWith("Zero_balance");
//         });

//         it("Should fail if balance is insufficient", async function () {
//             await galeonContract.connect(addr1).mint(50, { value: 50 });
//             await expect(galeonContract.connect(addr1).redeem(100)).to.be.revertedWith("Insufficient_balance");
//         });
//         it("Should emit Transfer event on redeem", async function () {
//             await expect(galeonContract.redeem(50))
//                 .to.emit(galeonContract, 'Transfer')
//                 .withArgs(owner.address, ethers.constants.AddressZero, 50);
//         });
//     });

//     describe("withdrawFeeAmount", function () {
//         beforeEach(async function () {
//             await galeonContract.connect(owner).setMintPrice(1);
//             await galeonContract.connect(addr1).mint(5000, { value: ethers.utils.parseEther("9000") });
//             await galeonContract.connect(owner).setWithrawFee(100);
//         });

//         it("Should allow owner to withdraw fees", async function () {
//             const feeAmount = await galeonContract.connect(owner).withrawFeesAmount();
//             expect(feeAmount).to.equal(0);
//         });

//         it("Should fail if non-owner tries to withdraw fees", async function () {
//             await expect(galeonContract.connect(nonOwner).withdrawFeeAmount()).to.be.revertedWith("Not_authorized");
//         });

//         it("Should fail if there are no fees to withdraw", async function () {
//             await expect(galeonContract.connect(owner).withdrawFeeAmount()).to.be.revertedWith("No_fees_to_withdraw");
//         });

//         //Esperar a la respuesta de la pregunta
//         it("Should accumulate fees and allow withdrawal", async function () {
            
//             await galeonContract.connect(owner).setMintPrice(1);
//             await galeonContract.connect(addr1).mint(5000, { value: ethers.utils.parseEther("9000") });
//             await galeonContract.connect(owner).setWithrawFee(100);
//             await galeonContract.connect(addr1).redeem(100);

//             let accumulatedFees = await galeonContract.withrawFeesAmount();
//             //Para asegurarnos de que al realizar el reedem que genera el fee, se acumule el fee
//             expect(accumulatedFees).to.be.equal(1);

//             const initialOwnerBalance = await ethers.provider.getBalance(ownersContract.address);
      
//             await galeonContract.connect(owner).withdrawFeeAmount();

//             const finalOwnerBalance = await ethers.provider.getBalance(ownersContract.address);
 
//             expect(finalOwnerBalance).to.be.equal(initialOwnerBalance + accumulatedFees);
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
//             await expect(galeonContract.connect(addr1).transfer(owner.address, 1)).to.be.revertedWith("Insufficient_balance");
//         });

//         it("Should fail if recipient is the zero address", async function () {
//             await expect(galeonContract.transfer(ethers.constants.AddressZero, 50)).to.be.revertedWith("Invalid_address");
//         });

//         it("Should fail if value is zero", async function () {
//             await expect(galeonContract.transfer(addr1.address, 0)).to.be.revertedWith("Invalid_value");
//         });

//         it("Should fail if sender is sending tokens to themselves", async function () {
//             await expect(galeonContract.transfer(owner.address, 50)).to.be.revertedWith("Invalid_recipient");
//         });

//         it("Should allow approved transfer", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             await galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 50);

//             expect(await galeonContract.balanceOf(owner.address)).to.equal(50);
//             expect(await galeonContract.balanceOf(addr2.address)).to.equal(50);
//         });
//     });

//     describe("TransferFrom Validations", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.mint(100, { value: 100 });
//             await galeonContract.approve(addr1.address, 50);
//         });

//         it("Should transfer tokens from one account to another", async function () {
//             await galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 50);
//             expect(await galeonContract.balanceOf(owner.address)).to.equal(50);
//             expect(await galeonContract.balanceOf(addr2.address)).to.equal(50);
//         });

//         it("Should decrease the allowance after transfer", async function () {
//             await galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 50);
//             const allowance = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowance).to.equal(0);
//         });

//         it("Should emit Transfer event", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 50))
//                 .to.emit(galeonContract, "Transfer")
//                 .withArgs(owner.address, addr2.address, 50);
//         });

//         it("Should revert if _from address is zero", async function () {
//             await expect(galeonContract.transferFrom(ethers.constants.AddressZero, addr2.address, 50))
//                 .to.be.revertedWith("Invalid_address");
//         });

//         it("Should revert if _to address is zero", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, ethers.constants.AddressZero, 50))
//                 .to.be.revertedWith("Invalid_address");
//         });

//         it("Should revert if _to address is the same as _from", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, owner.address, 50))
//                 .to.be.revertedWith("Invalid_recipient");
//         });

//         it("Should revert if value is zero", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 0))
//                 .to.be.revertedWith("Invalid_value");
//         });

//         it("Should revert if balance is insufficient", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 200))
//                 .to.be.revertedWith("Insufficient_balance");
//         });

//         it("Should revert if allowance is insufficient", async function () {
//             await expect(galeonContract.connect(addr1).transferFrom(owner.address, addr2.address, 60))
//                 .to.be.revertedWith("Insufficient_allowance");
//         });

//         it("Should transfer tokens if msg.sender is the owner", async function () {
//             await galeonContract.transferFrom(owner.address, addr2.address, 50);
//             expect(await galeonContract.balanceOf(owner.address)).to.equal(50);
//             expect(await galeonContract.balanceOf(addr2.address)).to.equal(50);
//         });

//     });


//     describe("Approve Validations", function () {
//         beforeEach(async function () {
//             await galeonContract.setMintPrice(1);
//             await galeonContract.mint(100, { value: 100 });
//         });

//         it("Should approve an address to spend tokens", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             const allowance = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowance).to.equal(50);
//         });

//         it("Should overwrite the current allowance", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             await galeonContract.approve(addr1.address, 100);
//             const allowance = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowance).to.equal(100);
//         });

//         it("Should emit Approval event", async function () {
//             await expect(galeonContract.approve(addr1.address, 50))
//                 .to.emit(galeonContract, "Approval")
//                 .withArgs(owner.address, addr1.address, 50);
//         });

//         it("Should revert if spender is the zero address", async function () {
//             await expect(galeonContract.approve(ethers.constants.AddressZero, 50))
//                 .to.be.revertedWith("Invalid_address");
//         });

//         it("Should revert if value exceeds sender's balance", async function () {
//             await expect(galeonContract.approve(addr1.address, 200))
//                 .to.be.revertedWith("Insufficient_balance");
//         });

//         it("Should allow setting allowance to zero", async function () {
//             await galeonContract.approve(addr1.address, 50);
//             await galeonContract.approve(addr1.address, 0);
//             const allowance = await galeonContract.allowance(owner.address, addr1.address);
//             expect(allowance).to.equal(0);
//         });


//     });

// });

