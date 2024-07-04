// const { ethers } = require("hardhat");
// const { expect } = require("chai");

// describe("BettingContract Tests", function () {
//   let BettingContract, bettingContract;
//   let Galeon, galeonContract;
//   let Wildcard, wildcardContract;
//   let BetCertificate, betCertificateContract;
//   let OwnersContract, ownersContract;
//   let owner, addr1, addr2, nonOwner;
//   const commissionFee = 500;
//   const minBetAmount = 2;
//   const tokenURI = "https://example.com/token/";
//   const mintPrice = 1;
//   let betEpoch;
//   const fee = 0;
//   const bounty = 0;
//   const MAX_COMISSION_FEE = 700;

//   beforeEach(async function () {
//     [owner, addr1, addr2, nonOwner] = await ethers.getSigners();

//     OwnersContract = await ethers.getContractFactory("OwnersContract");
//     ownersContract = await OwnersContract.deploy();
//     await ownersContract.deployed();

//     Galeon = await ethers.getContractFactory("Galeon");
//     galeonContract = await Galeon.deploy(
//       "Galeon",
//       "GAL",
//       ownersContract.address
//     );
//     await galeonContract.deployed();

//     await galeonContract.setMintPrice(mintPrice);

//     BettingContract = await ethers.getContractFactory("BettingContract");
//     bettingContract = await BettingContract.deploy(
//       commissionFee,
//       ownersContract.address
//     );
//     await bettingContract.deployed();

//     Wildcard = await ethers.getContractFactory("Wildcard");
//     wildcardContract = await Wildcard.deploy(
//       "Wildcard",
//       "WLD",
//       tokenURI,
//       bettingContract.address
//     );
//     await wildcardContract.deployed();

//     BetCertificate = await ethers.getContractFactory("BetCertificate");
//     betCertificateContract = await BetCertificate.deploy(
//       "BetCertificate",
//       "BETC",
//       tokenURI,
//       bettingContract.address
//     );
//     await betCertificateContract.deployed();

//     await bettingContract.setTokenContracts(
//       galeonContract.address,
//       betCertificateContract.address,
//       wildcardContract.address
//     );
//     await bettingContract.setMinBetAmount(minBetAmount);

//     betEpoch = await bettingContract.getBetEpoch();
//   });

//   describe("Deployment", function () {
//     it("Should deploy with correct values", async function () {
//       expect(await bettingContract.commissionFee()).to.equal(commissionFee);
//       expect(await bettingContract.minBetAmount()).to.equal(minBetAmount);
//       expect(await bettingContract.ownersContract()).to.equal(
//         ownersContract.address
//       );
//     });

//     it("Should not deploy with invalid commission fee", async function () {
//       const BettingContractInvalid = await ethers.getContractFactory(
//         "BettingContract"
//       );
//       await expect(
//         BettingContractInvalid.deploy(800, ownersContract.address)
//       ).to.be.revertedWith("Invalid_commissionFee");
//     });

//     it("Should not deploy with invalid owners contract address", async function () {
//       const BettingContractInvalid = await ethers.getContractFactory(
//         "BettingContract"
//       );
//       await expect(
//         BettingContractInvalid.deploy(
//           commissionFee,
//           ethers.constants.AddressZero
//         )
//       ).to.be.revertedWith("Invalid_ownersContract");
//     });
//   });
//   describe("Getters", function () {
//     it("should return the correct Galeon contract address", async function () {
//       expect(await bettingContract.galeonContract()).to.equal(
//         galeonContract.address
//       );
//     });
//     it("should return the correct Wildcard contract address", async function () {
//       expect(await bettingContract.wildcardContract()).to.equal(
//         wildcardContract.address
//       );
//     });
//     it("should return the correct BetCertificate contract address", async function () {
//       expect(await bettingContract.betCertificateContract()).to.equal(
//         betCertificateContract.address
//       );
//     });
//     it("should return the correct OwnersContract address", async function () {
//       expect(await bettingContract.ownersContract()).to.equal(
//         ownersContract.address
//       );
//     });
//     it("should return the correct minimum bet amount", async function () {
//       expect(await bettingContract.minBetAmount()).to.equal(minBetAmount);
//     });
//     it("should return the correct total fee", async function () {
//       expect(await bettingContract.totalFee()).to.equal(fee);
//     });
//     it("should return the correct bounty to collect", async function () {
//       expect(await bettingContract.bountyToCollect()).to.equal(bounty);
//     });
//     it("should return the correct commission fee", async function () {
//       expect(await bettingContract.commissionFee()).to.equal(commissionFee);
//     });
//     it("should return the correct bet epoch", async function () {
//       expect(await bettingContract.getBetEpoch()).to.equal(betEpoch);
//     });
//   });
//   describe("Bet Function", function () {
//     it("should revert if amount is less than minBetAmount", async function () {
//       await expect(
//         bettingContract.connect(addr1).bet(minBetAmount - 1, 0)
//       ).to.be.revertedWith("Invalid_amount");
//     });
//     it("should revert if bettor's Galeon balance is less than amount", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(1, { value: ethers.utils.parseEther("200") });

//       await expect(bettingContract.connect(addr1).bet(2, 1)).to.be.revertedWith(
//         "Insufficient_balance"
//       );
//     });
//     it("should revert if bettor's Galeon allowance to contract is less than amount", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(10, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 1);
//       await expect(bettingContract.connect(addr1).bet(5, 1)).to.be.revertedWith(
//         "Insufficient_allowance"
//       );
//     });
//     it("should place bet correctly if conditions are met", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 10);

//       await expect(bettingContract.connect(addr1).bet(10, 1))
//         .to.emit(bettingContract, "NewBet")
//         .withArgs(1, addr1.address, 10);

//       const bet = await bettingContract.bets(0);
//       expect(bet.amount).to.equal(10);
//       expect(bet.result).to.equal(1);

//       const epoch = await bettingContract.epochs(betEpoch);
//       expect(epoch.bounty).to.equal(10);
//     });
//   });
//   describe("Bet with Wildcard Function", function () {
//     it("should revert if amount is less than minBetAmount", async function () {
//       await bettingContract.setMinBetAmount(2);
//       await expect(
//         bettingContract.connect(addr1).betWithWildcard(1, 1, 1)
//       ).to.be.revertedWith("Invalid_amount");
//     });
//     it("should revert if bettor's Galeon balance is less than amount", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await expect(
//         bettingContract.connect(addr1).betWithWildcard(40, 1, 1)
//       ).to.be.revertedWith("Insufficient_balance");
//     });
//     it("should revert if bettor's Galeon allowance to contract is less than amount", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 1);
//       await expect(
//         bettingContract.connect(addr1).betWithWildcard(10, 1, 1)
//       ).to.be.revertedWith("Insufficient_allowance");
//     });
//   });
//   describe("Redeem Win Bet Certificate Function", function () {
//     it("should revert if the sender is not the owner of the bet certificate", async function () {
//       betEpoch = await bettingContract.getBetEpoch();
//       await bettingContract.mintCertificateForTests(
//         addr2.address,
//         1,
//         betEpoch,
//         1
//       );
//       await expect(
//         bettingContract.connect(addr1).redeemWinBetCertificate(1)
//       ).to.be.revertedWith("Not_the_owner");
//     });
//     it("should revert if the bet certificate is not a win", async function () {
//       betEpoch = 0;
//       await bettingContract.setEpochResult(betEpoch, 2);
//       await bettingContract.mintCertificateForTests(
//         addr1.address,
//         1,
//         betEpoch,
//         2
//       );
//       await expect(
//         bettingContract.connect(addr1).redeemWinBetCertificate(1)
//       ).to.be.revertedWith("Your_bet_is_not_a_winner");
//     });
//     it("should revert if the bet epoch is not resolved", async function () {
//       betEpoch = 0;
//       let epoch = await bettingContract.epochs(betEpoch);
//       await bettingContract.setEpochResult(1, 2);
//       let epochAux = await bettingContract.epochs(1);
//       await bettingContract.setEpochResult(betEpoch, epoch.result);
//       await bettingContract.mintCertificateForTests(
//         addr1.address,
//         1,
//         betEpoch,
//         epochAux.result
//       );
//       await expect(
//         bettingContract.connect(addr1).redeemWinBetCertificate(1)
//       ).to.be.revertedWith("Bet_not_resolved");
//     });
//   });
//   describe("RedeemLostBetCertificate Function", function () {
//     it("should revert if the sender is not the owner of the bet certificate", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 10);
//       await bettingContract.connect(addr1).bet(5, 2);

//       betEpoch = await bettingContract.getBetEpoch();

//       await expect(
//         bettingContract.connect(addr2).redeemLostBetCertificate(1, 1)
//       ).to.be.revertedWith("Not_the_owner");
//     });

//     it("should revert if the bet is not resolved", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 10);
//       await bettingContract.connect(addr1).bet(5, 2);

//       await expect(
//         bettingContract.connect(addr1).redeemLostBetCertificate(1, 1)
//       ).to.be.revertedWith("Bet_not_resolved");
//     });

//     it("should revert if your bet was correct", async function () {
//       await galeonContract.setMintPrice(1);
//       await galeonContract
//         .connect(addr1)
//         .mint(20, { value: ethers.utils.parseEther("200") });
//       await galeonContract.connect(addr1).approve(bettingContract.address, 10);
//       await bettingContract.connect(addr1).bet(5, 2);

//       await expect(
//         bettingContract.connect(addr1).redeemLostBetCertificate(1, 1)
//       ).to.be.revertedWith("Bet_not_resolved");
//     });
//   });
//   describe("setTokenContracts Function", function () {
//     it("should set the token contracts correctly", async function () {
//       await bettingContract.setTokenContracts(
//         galeonContract.address,
//         betCertificateContract.address,
//         wildcardContract.address
//       );

//       expect(await bettingContract.galeonContract()).to.equal(
//         galeonContract.address
//       );
//       expect(await bettingContract.betCertificateContract()).to.equal(
//         betCertificateContract.address
//       );
//       expect(await bettingContract.wildcardContract()).to.equal(
//         wildcardContract.address
//       );
//     });
//     it("should revert if the caller is not an owner", async function () {
//       await expect(
//         bettingContract
//           .connect(addr1)
//           .setTokenContracts(
//             galeonContract.address,
//             betCertificateContract.address,
//             wildcardContract.address
//           )
//       ).to.be.revertedWith("Not_authorized");
//     });
//     it("should revert if the galeon contract address is invalid", async function () {
//       await expect(
//         bettingContract.setTokenContracts(
//           ethers.constants.AddressZero,
//           betCertificateContract.address,
//           wildcardContract.address
//         )
//       ).to.be.revertedWith("Invalid_galeonContract");
//     });
//     it("should revert if the bet certificate contract address is invalid", async function () {
//       await expect(
//         bettingContract.setTokenContracts(
//           galeonContract.address,
//           ethers.constants.AddressZero,
//           wildcardContract.address
//         )
//       ).to.be.revertedWith("Invalid_betCertificateContract");
//     });
//     it("should revert if the wildcard contract address is invalid", async function () {
//       await expect(
//         bettingContract.setTokenContracts(
//           galeonContract.address,
//           betCertificateContract.address,
//           ethers.constants.AddressZero
//         )
//       ).to.be.revertedWith("Invalid_wildcardContract");
//     });
//   });
//   describe("setMintBetAmount Function", function () {
//     it("should set the minBetAmount if the caller is an owner", async function () {
//       await ownersContract.addOwner(owner.address);
//       await bettingContract.connect(owner).setMinBetAmount(1);
//       const result = await bettingContract.minBetAmount();
//       expect(result).to.be.equal(1);
//     });
//     it("should revert if the minBetAmount is zero", async function () {
//       await expect(bettingContract.setMinBetAmount(0)).to.be.revertedWith(
//         "Invalid_minBetAmount"
//       );
//     });

//     it("should revert if the caller is not an owner", async function () {
//       await expect(
//         bettingContract.connect(nonOwner).setMinBetAmount(1)
//       ).to.be.revertedWith("Not_authorized");
//     });
//   });
//   describe("setEpochResult Function", function () {
//     it("should set the epoch result correctly", async function () {
//       await ethers.provider.send("evm_increaseTime", [86400]);

//       await bettingContract.setEpochResult(0, 1);

//       const epoch = await bettingContract.epochs(0);
//       expect(epoch.result).to.equal(1);

//       const fee = (epoch.bounty * commissionFee) / 10000;
//       expect(epoch.fee).to.equal(fee);
//     });
//   });
//   it("should revert if less than 24 hours have passed since the epoch started", async function () {
//     await expect(
//       bettingContract.setEpochResult(betEpoch, 1)
//     ).to.be.revertedWith("Invalid_betEpoch");
//   });
//   it("should revert if the result has already been set", async function () {
//     await ethers.provider.send("evm_increaseTime", [86400]); // Increase time by 24 hours
//     await ethers.provider.send("evm_mine");

//     await bettingContract.setEpochResult(0, 1);

//     await expect(bettingContract.setEpochResult(0, 1)).to.be.revertedWith(
//       "Result_already_set"
//     );
//   });
//   it("should update the total fee and bounty to collect correctly", async function () {
//     await ethers.provider.send("evm_increaseTime", [86400]);
//     await ethers.provider.send("evm_mine");

//     await bettingContract.setEpochResult(0, 1);

//     const fee = (await bettingContract.epochs(0)).fee;
//     const totalFee = await bettingContract.totalFee();
//     const bountyToCollect = await bettingContract.bountyToCollect();

//     expect(totalFee).to.equal(fee);
//     expect(bountyToCollect).to.equal(
//       (await bettingContract.epochs(0)).bounty - fee
//     );
//   });
//   describe("setMintPrice Function", function () {
//     it("should set the mint price if the mint price is greater than zero", async function () {
//       const wildcardType = 1;
//       const mintPriceToSet = 10;
//       await bettingContract.setMintPrice(wildcardType, mintPriceToSet);

//       const result = await wildcardContract.mintPrice(wildcardType);
//       await expect(result).to.be.equal(mintPriceToSet);
//     });

//     it("should revert if the mint price is zero", async function () {
//       const wildcardType = 1;
//       await expect(
//         bettingContract.setMintPrice(wildcardType, 0)
//       ).to.be.revertedWith("Invalid_mintprice");
//     });
//   });
//   describe("setCommissionFee Function", function () {
//     it("should set the commission fee correctly when called by an owner", async function () {
//       await bettingContract.connect(owner).setCommissionFee(500);
//       const fee = await bettingContract.commissionFee();
//       expect(fee).to.equal(500);
//     });
//     it("should revert if the commission fee is zero", async function () {
//       await expect(
//         bettingContract.connect(owner).setCommissionFee(0)
//       ).to.be.revertedWith("Invalid_commissionFee");
//     });
//     it("should revert if the commission fee is greater than MAX_COMISSION_FEE", async function () {
//       await expect(
//         bettingContract.connect(owner).setCommissionFee(MAX_COMISSION_FEE + 1)
//       ).to.be.revertedWith("Invalid_commissionFee");
//     });

//     it("should revert if called by a non-owner", async function () {
//       await expect(
//         bettingContract.connect(addr1).setCommissionFee(500)
//       ).to.be.revertedWith("Not_authorized");
//     });
//   });
//   describe("claimGaleons Function", function () {
//     it("should revert if there are no fees to claim", async function () {
//       await expect(
//         bettingContract.connect(owner).claimGaleons()
//       ).to.be.revertedWith("No_fees_to_claim");
//     });

//     it("should revert if called by a non-owner", async function () {
//       await expect(
//         bettingContract.connect(addr1).claimGaleons()
//       ).to.be.revertedWith("Not_authorized");
//     });
//   });
// });
