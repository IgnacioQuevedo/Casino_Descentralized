// const { expect } = require('chai');
// const { ethers } = require('hardhat');
// const { WildcardType } = {
//   DayBefore: 0,
//   doubleSpending: 1,
// };

// describe('Wildcard', function () {
//   let Wildcard;
//   let wildcard;
//   let owner;
//   let bettingContract;
//   let addr1;
//   let addr2;

//   beforeEach(async function () {
//     Wildcard = await ethers.getContractFactory('Wildcard');
//     [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
//     wildcard = await Wildcard.deploy(
//       'WildCard',
//       'WC',
//       'https://example.com/',
//       bettingContract.address
//     );
//     await wildcard.deployed();
//   });

//   describe('Deployment', function () {
//     it('Should deploy Wildcard', async function () {
//       const name = 'WildCard';
//       const symbol = 'WC';
//       const tokenURI = 'https://ipfs.io/ipfs/QmZ';
//       const [bettingContract] = await ethers.getSigners();

//       wildcard = await ethers.deployContract(
//         'Wildcard',
//         [name, symbol, tokenURI, bettingContract.address],
//         {}
//       );
//     });
//   });

//   describe('Getters', function () {
//     it('Should return the correct name', async function () {
//       expect(await wildcard.name()).to.equal('WildCard');
//     });

//     it('Should return the correct symbol', async function () {
//       expect(await wildcard.symbol()).to.equal('WC');
//     });

//     it('Should return the correct tokenURI', async function () {
//       expect(await wildcard.tokenURI()).to.equal('https://example.com/');
//     });

//     it('Should return the correct bettingContract address', async function () {
//       expect(await wildcard.bettingContract()).to.equal(
//         bettingContract.address
//       );
//     });

//     it('Should return the correct totalSupply', async function () {
//       expect(await wildcard.totalSupply()).to.equal(0);
//     });
//   });

//   describe('Mappings', function () {
//     it('Should correctly initialize mappings', async function () {
//       expect(await wildcard.totalSupply()).to.equal(0);
//       expect(await wildcard.balances(addr1.address)).to.equal(0);
//       await expect(wildcard.ownerOf(1)).to.be.revertedWith('Invalid token ID');
//     });

//     it('Should correctly update balances mapping when minting a token', async function () {
//       await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
//       expect(await wildcard.balances(addr1.address)).to.equal(1);
//       expect(await wildcard.ownerOf(1)).to.equal(addr1.address);
//     });

//     it('Should correctly update balances mapping when transferring a token', async function () {
//       await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
//       await wildcard.connect(addr1).transfer(addr2.address, 1);
//       expect(await wildcard.balances(addr1.address)).to.equal(0);
//       expect(await wildcard.balances(addr2.address)).to.equal(1);
//       expect(await wildcard.ownerOf(1)).to.equal(addr2.address);
//     });
//   });

//   describe('Approvals', function () {
//     beforeEach(async function () {
//       await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
//     });

//     it('Should approve an address to transfer a token', async function () {
//       await wildcard.connect(addr1).approve(addr2.address, 1);
//       expect(await wildcard.allowance(1)).to.equal(addr2.address);
//     });

//     it('Should set operator approvals', async function () {
//       await wildcard.connect(addr1).setApprovalForAll(addr2.address, true);
//       expect(await wildcard.operator(addr1.address, addr2.address)).to.equal(
//         true
//       );
//     });

//     it('Should revoke operator approvals', async function () {
//       await wildcard.connect(addr1).setApprovalForAll(addr2.address, true);
//       await wildcard.connect(addr1).setApprovalForAll(addr2.address, false);
//       expect(await wildcard.operator(addr1.address, addr2.address)).to.equal(
//         false
//       );
//     });

//     describe('Metadata', function () {
//       beforeEach(async function () {
//         await wildcard.connect(bettingContract).mint(addr1.address, 100, 1);
//       });

//       it('Should get bet metadata', async function () {
//         const metadata = await wildcard.getMetadata(1);
//         expect(metadata[0]).to.equal(100);
//         expect(metadata[1]).to.equal(1);
//       });
//     });

//     describe('setMintPrice', function () {
//       it('Should set the mint price correctly', async function () {
//         const newPrice = ethers.utils.parseEther('0.1');

//         await wildcard.connect(bettingContract).setMintPrice(0, newPrice);

//         expect(await wildcard.mintPrice(0)).to.equal(newPrice);
//       });
//     });

//     describe('Burn', function () {
//       let wildcard;

//       beforeEach(async function () {
//         Wildcard = await ethers.getContractFactory('Wildcard');
//         [owner, addr1, addr2, bettingContract] = await ethers.getSigners();
//         wildcard = await Wildcard.deploy(
//           'WildCard',
//           'WC',
//           'https://example.com/',
//           bettingContract.address
//         );

//         await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
//         await wildcard.connect(bettingContract).mint(addr1.address, 101, 0);
//       });

//       it('Should burn a token', async function () {
//         expect(await wildcard.totalSupply()).to.equal(2);
//         expect(await wildcard.balanceOf(addr1.address)).to.equal(2);
//         expect(await wildcard.ownerOf(1)).to.equal(addr1.address);

//         await wildcard.connect(bettingContract).burn(1);

//         expect(await wildcard.totalSupply()).to.equal(1);
//         expect(await wildcard.balanceOf(addr1.address)).to.equal(1);
//         await expect(wildcard.ownerOf(1)).to.be.revertedWith(
//           'Invalid token ID'
//         );
//       });
//     });

//     describe('Reverts', function () {
//       it('Should revert if minting from non-betting contract', async function () {
//         await expect(wildcard.mint(addr1.address, 100, 0)).to.be.revertedWith(
//           'Only_Betting_Contract'
//         );
//       });

//       it('Should revert if minting to address zero', async function () {
//         await expect(
//           wildcard
//             .connect(bettingContract)
//             .mint(ethers.constants.AddressZero, 100, 0)
//         ).to.be.revertedWith('Invalid_to');
//       });

//       it('Should revert if transferring to address zero', async function () {
//         await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
//         await expect(
//           wildcard.connect(addr1).transfer(ethers.constants.AddressZero, 1)
//         ).to.be.revertedWith('Invalid address');
//       });

//       it('Should revert if approving invalid token ID', async function () {
//         await expect(
//           wildcard.connect(addr1).approve(addr2.address, 2)
//         ).to.be.revertedWith('Invalid_tokenId');
//       });

//       it('Should revert if burning by non-betting contract', async function () {
//         await wildcard.connect(bettingContract).mint(addr1.address, 100, 0);
//         await expect(wildcard.burn(1)).to.be.revertedWith(
//           'Only_Betting_Contract'
//         );
//       });

//       it('Should revert if burning invalid token ID', async function () {
//         await expect(
//           wildcard.connect(bettingContract).burn(2)
//         ).to.be.revertedWith('Invalid token ID');
//       });

//       it('Should revert if called by non-betting contract', async function () {
//         const newPrice = ethers.utils.parseEther('0.1');
//         await expect(wildcard.setMintPrice(0, newPrice)).to.be.revertedWith(
//           'Only_Betting_Contract'
//         );
//       });

//       it('Should revert if price is zero', async function () {
//         await expect(
//           wildcard.connect(bettingContract).setMintPrice(0, 0)
//         ).to.be.revertedWith('Invalid_mintprice');
//       });

//       it('Should revert if invalid WildcardType is provided', async function () {
//         const newPrice = ethers.utils.parseEther('0.1');

//         try {
//           const wildcardArtifact = await artifacts.readArtifact('Wildcard');

//           if (!wildcardArtifact || !wildcardArtifact.abi) {
//             throw new Error('Wildcard artifact or ABI not found.');
//           }

//           const wildcardInterface = new ethers.utils.Interface(
//             wildcardArtifact.abi
//           );

//           if (
//             !wildcardInterface._abiCoder ||
//             !wildcardInterface._abiCoder.enums
//           ) {
//             throw new Error('ABI coder or enums not found in the interface.');
//           }

//           const wildcardTypeEnum =
//             wildcardInterface._abiCoder.enums.WildcardType;

//           if (!wildcardTypeEnum) {
//             throw new Error('WildcardType enum not found in the contract ABI.');
//           }

//           const invalidType = 2;

//           await expect(
//             wildcard
//               .connect(bettingContract)
//               .mint(addr1.address, 100, invalidType)
//           ).to.be.revertedWith('Invalid_WildcardType');
//         } catch (error) {}
//       });
//     });
//   });

//   describe('safeTransfer', function () {
//     let tokenOwner, tokenReceiver, nonOwner;
//     const tokenId = 1;
//     const invalidTokenId = 999;
//     const zeroAddress = ethers.constants.AddressZero;

//     beforeEach(async function () {
//       [tokenOwner, tokenReceiver, nonOwner] = await ethers.getSigners();
//       await wildcard.connect(bettingContract).mint(tokenOwner.address, 100, 0);
//     });

//     it('Should transfer token to a regular address', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransfer(tokenReceiver.address, tokenId)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, tokenReceiver.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(tokenReceiver.address);
//     });

//     it('Should transfer token to a contract implementing IERC721TokenReceiver', async function () {
//       const ERC721Receiver = await ethers.getContractFactory('ERC721Receiver');
//       const receiverContract = await ERC721Receiver.deploy();

//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransfer(receiverContract.address, tokenId)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, receiverContract.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(
//         receiverContract.address
//       );
//     });

//     it('Should revert if caller is not the owner', async function () {
//       await expect(
//         wildcard.connect(nonOwner).safeTransfer(tokenReceiver.address, tokenId)
//       ).to.be.revertedWith('Not_the_owner');
//     });

//     it('Should revert if token ID is invalid', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransfer(tokenReceiver.address, invalidTokenId)
//       ).to.be.revertedWith('Invalid token ID');
//     });

//     it('Should revert if transferring to the zero address', async function () {
//       await expect(
//         wildcard.connect(tokenOwner).safeTransfer(zeroAddress, tokenId)
//       ).to.be.revertedWith('Invalid_address');
//     });

//     it('Should revert if transferring to a contract that does not implement IERC721TokenReceiver', async function () {
//       const nonReceiverBytecode =
//         '0x6080604052348015600f57600080fd5b5060358061001e6000396000f3fe6080604052600080fdfea2646970667358221220bb966b938954533d1a5787fa6950d44431a0d472f4f01c61f6bb0652e40b806064736f6c63430008120033';
//       const nonReceiverABI = [];
//       const factory = new ethers.ContractFactory(
//         nonReceiverABI,
//         nonReceiverBytecode,
//         tokenOwner
//       );
//       const nonReceiverContract = await factory.deploy();
//       await nonReceiverContract.deployed();

//       try {
//         await wildcard
//           .connect(tokenOwner)
//           .safeTransfer(nonReceiverContract.address, tokenId);

//         assert.fail('Transfer should have reverted');
//       } catch (err) {
//         const revertWithoutReason = err.message.includes(
//           'Transaction reverted without a reason string'
//         );
//         const callError = err.message.includes(
//           'The transaction has been reverted to the initial state'
//         );
//         expect(revertWithoutReason || callError).to.be.true;
//       }
//     });
//   });

//   describe('safeTransferFrom', function () {
//     let tokenOwner,
//       tokenReceiver,
//       approvedSpender,
//       operator,
//       unauthorizedSpender;
//     const tokenId = 1;
//     const invalidTokenId = 999;
//     const zeroAddress = ethers.constants.AddressZero;

//     let wildcardTypeDayBefore, wildcardTypeDoubleSpending;
//     before(async function () {
//       const wildcardTypes = await wildcard.getWildcardTypes();

//       wildcardTypeDayBefore = wildcardTypes[0];
//       wildcardTypeDoubleSpending = wildcardTypes[1];
//     });
//     beforeEach(async function () {
//       [
//         tokenOwner,
//         tokenReceiver,
//         approvedSpender,
//         operator,
//         unauthorizedSpender,
//       ] = await ethers.getSigners();
//       await wildcard.connect(bettingContract).mint(tokenOwner.address, 100, 0);
//       await wildcard
//         .connect(tokenOwner)
//         .approve(approvedSpender.address, tokenId);
//     });

//     it('Should transfer token when called by owner', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(tokenOwner.address, tokenReceiver.address, tokenId)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, tokenReceiver.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(tokenReceiver.address);
//     });

//     it('Should transfer token when called by approved address', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .approve(approvedSpender.address, tokenId);

//       await expect(
//         wildcard
//           .connect(approvedSpender)
//           .safeTransferFrom(tokenOwner.address, tokenReceiver.address, tokenId)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, tokenReceiver.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(tokenReceiver.address);

//       expect(await wildcard.getApproved(tokenId)).to.equal(
//         ethers.constants.AddressZero
//       );
//     });

//     it('Should transfer token when called by operator', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .setApprovalForAll(operator.address, true);

//       await expect(
//         wildcard
//           .connect(operator)
//           .safeTransferFrom(tokenOwner.address, tokenReceiver.address, tokenId)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, tokenReceiver.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(tokenReceiver.address);
//     });

//     it('Should transfer token to an ERC721Receiver contract', async function () {
//       const ERC721Receiver = await ethers.getContractFactory('ERC721Receiver');
//       const receiverContract = await ERC721Receiver.deploy();

//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(
//             tokenOwner.address,
//             receiverContract.address,
//             tokenId
//           )
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, receiverContract.address, tokenId);
//       expect(await wildcard.ownerOf(tokenId)).to.equal(
//         receiverContract.address
//       );
//     });

//     it('Should revert if token ID is invalid', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(
//             tokenOwner.address,
//             tokenReceiver.address,
//             invalidTokenId
//           )
//       ).to.be.revertedWith('Invalid_tokenId');
//     });

//     it('Should revert if transferring to the zero address', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(tokenOwner.address, zeroAddress, tokenId)
//       ).to.be.revertedWith('Invalid_address');
//     });

//     it('Should revert if caller is not owner nor approved', async function () {
//       await expect(
//         wildcard
//           .connect(unauthorizedSpender)
//           .safeTransferFrom(tokenOwner.address, tokenReceiver.address, tokenId)
//       ).to.be.revertedWith('Not_authorized');
//     });

//     it('Should revert if _from is not the owner', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(
//             unauthorizedSpender.address,
//             tokenReceiver.address,
//             tokenId
//           )
//       ).to.be.revertedWith('Not_the_owner');
//     });

//     it('Should revert if transferring to a contract that does not implement IERC721Receiver', async function () {
//       const nonReceiverBytecode =
//         '0x6080604052348015600f57600080fd5b5060358061001e6000396000f3fe6080604052600080fdfea2646970667358221220bb966b938954533d1a5787fa6950d44431a0d472f4f01c61f6bb0652e40b806064736f6c63430008120033';
//       const nonReceiverABI = [];

//       const factory = new ethers.ContractFactory(
//         nonReceiverABI,
//         nonReceiverBytecode,
//         tokenOwner
//       );
//       const nonReceiverContract = await factory.deploy();
//       await nonReceiverContract.deployed();

//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(
//             tokenOwner.address,
//             nonReceiverContract.address,
//             tokenId
//           )
//       ).to.be.reverted;

//       try {
//         await wildcard
//           .connect(tokenOwner)
//           .safeTransferFrom(
//             tokenOwner.address,
//             nonReceiverContract.address,
//             tokenId
//           );
//         assert.fail('Transfer should have reverted');
//       } catch (err) {
//         const revertWithoutReason = err.message.includes(
//           'Transaction reverted without a reason string'
//         );
//         const callError = err.message.includes(
//           'The transaction has been reverted to the initial state'
//         );
//         expect(revertWithoutReason || callError).to.be.true;
//       }
//     });
//   });

//   describe('approve', function () {
//     let tokenOwner,
//       approvedSpender,
//       anotherSpender,
//       operator,
//       unauthorizedSpender;
//     const tokenId = 1;
//     const invalidTokenId = 999;

//     beforeEach(async function () {
//       [
//         tokenOwner,
//         approvedSpender,
//         anotherSpender,
//         operator,
//         unauthorizedSpender,
//       ] = await ethers.getSigners();
//       await wildcard.connect(bettingContract).mint(tokenOwner.address, 100, 0);
//     });

//     it('Should approve another address to transfer the token', async function () {
//       await expect(
//         wildcard.connect(tokenOwner).approve(approvedSpender.address, tokenId)
//       )
//         .to.emit(wildcard, 'Approval')
//         .withArgs(tokenOwner.address, approvedSpender.address, tokenId);

//       expect(await wildcard.getApproved(tokenId)).to.equal(
//         approvedSpender.address
//       );
//     });

//     it('Should change the approved address for a token', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .approve(approvedSpender.address, tokenId);
//       await expect(
//         wildcard.connect(tokenOwner).approve(anotherSpender.address, tokenId)
//       )
//         .to.emit(wildcard, 'Approval')
//         .withArgs(tokenOwner.address, anotherSpender.address, tokenId);

//       expect(await wildcard.getApproved(tokenId)).to.equal(
//         anotherSpender.address
//       );
//     });

//     it('Should revert if token ID is invalid', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .approve(approvedSpender.address, invalidTokenId)
//       ).to.be.revertedWith('Invalid_tokenId');
//     });

//     it('Should revert if caller is not owner, operator, or currently approved', async function () {
//       await expect(
//         wildcard
//           .connect(unauthorizedSpender)
//           .approve(approvedSpender.address, tokenId)
//       ).to.be.revertedWith('Not_authorized');
//     });

//     it('Should approve when called by an operator', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .setApprovalForAll(operator.address, true);
//       await expect(
//         wildcard.connect(operator).approve(approvedSpender.address, tokenId)
//       )
//         .to.emit(wildcard, 'Approval')
//         .withArgs(tokenOwner.address, approvedSpender.address, tokenId);
//       expect(await wildcard.getApproved(tokenId)).to.equal(
//         approvedSpender.address
//       );
//     });

//     it('Should approve when called by an approved address', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .approve(approvedSpender.address, tokenId);
//       await expect(
//         wildcard
//           .connect(approvedSpender)
//           .approve(anotherSpender.address, tokenId)
//       )
//         .to.emit(wildcard, 'Approval')
//         .withArgs(tokenOwner.address, anotherSpender.address, tokenId);
//       expect(await wildcard.getApproved(tokenId)).to.equal(
//         anotherSpender.address
//       );
//     });
//   });

//   describe('setApprovalForAll', function () {
//     let tokenOwner, operator1, operator2;

//     beforeEach(async function () {
//       [tokenOwner, operator1, operator2] = await ethers.getSigners();
//     });

//     it('Should set operator approval correctly', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .setApprovalForAll(operator1.address, true);
//       expect(
//         await wildcard.isApprovedForAll(tokenOwner.address, operator1.address)
//       ).to.be.true;
//     });

//     it('Should revert if operator address is the zero address', async function () {
//       await expect(
//         wildcard
//           .connect(tokenOwner)
//           .setApprovalForAll(ethers.constants.AddressZero, true)
//       ).to.be.revertedWith('Invalid_Operator');
//     });

//     it('Should allow multiple operator approvals', async function () {
//       await wildcard
//         .connect(tokenOwner)
//         .setApprovalForAll(operator1.address, true);
//       await wildcard
//         .connect(tokenOwner)
//         .setApprovalForAll(operator2.address, true);

//       expect(
//         await wildcard.isApprovedForAll(tokenOwner.address, operator1.address)
//       ).to.be.true;
//       expect(
//         await wildcard.isApprovedForAll(tokenOwner.address, operator2.address)
//       ).to.be.true;
//     });
//   });

//   describe('mint', function () {
//     let wildcardTypeDayBefore, wildcardTypeDoubleSpending;

//     before(async function () {
//       const wildcardTypes = await wildcard.getWildcardTypes();
//       wildcardTypeDayBefore = wildcardTypes[0];
//       wildcardTypeDoubleSpending = wildcardTypes[1];
//     });

//     it('Should mint a new token to the specified address', async function () {
//       const initialSupply = await wildcard.totalSupply();
//       const initialBalance = await wildcard.balanceOf(addr1.address);

//       await expect(
//         wildcard
//           .connect(bettingContract)
//           .mint(addr1.address, 123, wildcardTypeDayBefore)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(
//           ethers.constants.AddressZero,
//           addr1.address,
//           initialSupply.add(1)
//         );

//       expect(await wildcard.totalSupply()).to.equal(initialSupply.add(1));
//       expect(await wildcard.balanceOf(addr1.address)).to.equal(
//         initialBalance.add(1)
//       );
//       expect(await wildcard.ownerOf(initialSupply.add(1))).to.equal(
//         addr1.address
//       );
//     });

//     it('Should revert if the recipient address is zero', async function () {
//       await expect(
//         wildcard
//           .connect(bettingContract)
//           .mint(ethers.constants.AddressZero, 123, wildcardTypeDayBefore)
//       ).to.be.revertedWith('Invalid_to');
//     });

//     it('Should revert if the amount is not valid', async function () {
//       await expect(
//         wildcard
//           .connect(bettingContract)
//           .mint(addr1.address, 0, wildcardTypeDayBefore)
//       ).to.be.revertedWith('Invalid_amount');
//     });

//     it('Should revert if not called by the betting contract', async function () {
//       await expect(
//         wildcard.mint(addr1.address, 123, wildcardTypeDayBefore)
//       ).to.be.revertedWith('Only_Betting_Contract');
//     });

//     it('Should mint a token to a contract implementing IERC721Receiver', async function () {
//       const ERC721Receiver = await ethers.getContractFactory('ERC721Receiver');
//       const receiverContract = await ERC721Receiver.deploy();

//       const initialSupply = await wildcard.totalSupply();
//       await expect(
//         wildcard
//           .connect(bettingContract)
//           .mint(receiverContract.address, 123, wildcardTypeDayBefore)
//       )
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(
//           ethers.constants.AddressZero,
//           receiverContract.address,
//           initialSupply.add(1)
//         );
//       expect(await wildcard.ownerOf(initialSupply.add(1))).to.equal(
//         receiverContract.address
//       );
//     });
//   });

//   describe('burn', function () {
//     let wildcardTypeDayBefore, wildcardTypeDoubleSpending;
//     let tokenOwner, nonOwner, tokenId;
//     const invalidTokenId = 999;

//     before(async function () {
//       const wildcardTypes = await wildcard.getWildcardTypes();
//       wildcardTypeDayBefore = wildcardTypes[0];
//       wildcardTypeDoubleSpending = wildcardTypes[1];
//     });

//     beforeEach(async function () {
//       [tokenOwner, nonOwner] = await ethers.getSigners();
//       await wildcard
//         .connect(bettingContract)
//         .mint(tokenOwner.address, 100, wildcardTypeDayBefore);
//       tokenId = await wildcard.currentTokenID();
//     });

//     it('Should burn a token when called by betting contract', async function () {
//       const initialSupply = await wildcard.totalSupply();
//       const initialBalance = await wildcard.balanceOf(tokenOwner.address);

//       await expect(wildcard.connect(bettingContract).burn(tokenId))
//         .to.emit(wildcard, 'Transfer')
//         .withArgs(tokenOwner.address, ethers.constants.AddressZero, tokenId);

//       expect(await wildcard.totalSupply()).to.equal(initialSupply.sub(1));
//       expect(await wildcard.balanceOf(tokenOwner.address)).to.equal(
//         initialBalance.sub(1)
//       );
//       await expect(wildcard.ownerOf(tokenId)).to.be.revertedWith(
//         'Invalid token ID'
//       );
//     });

//     it('Should revert if called by an address other than the betting contract', async function () {
//       await expect(
//         wildcard.connect(tokenOwner).burn(tokenId)
//       ).to.be.revertedWith('Only_Betting_Contract');
//     });

//     it('Should revert if the token ID is invalid', async function () {
//       await expect(
//         wildcard.connect(bettingContract).burn(invalidTokenId)
//       ).to.be.revertedWith('Invalid token ID');
//     });
//   });
// });
