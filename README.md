# Casino_Descentralized

A blockchain-based decentralized application (DApp) designed for a **prediction betting market** on the **Ether (ETH)** price.  
Built using **Solidity**, **Hardhat**, and **Web3.js**, the project integrates **ERC-20** and **ERC-721** token standards to create a complete decentralized betting ecosystem.

---

## Project Description

The project focuses on applying **smart contract programming techniques** and **decentralized application (DApp)** integration. Using the best programming practices learned throughout the degree, the goal is to design a platform that provides valuable functionality for users.

The objective is to model a **token and smart contract system** for a **prediction betting market** based on the **Ether (ETH)** price, built on **Blockchain technology**. This ecosystem involves two types of tokens — fungible and non-fungible — following the **ERC-20** and **ERC-721** standards, respectively.

Users must purchase **“Galleons”**, fungible ERC-20 tokens, to participate in bets. They will then **stake their Galleons** in the system’s contract to place a bet, receiving in return a **Bet Certificate NFT** (ERC-721).

Once the betting rounds close, the total amount of staked Galleons will be distributed among the winners in proportion to their wagered amounts. Winners must **burn their Bet Certificates** to obtain their staked Galleons plus the corresponding winnings. Players can redeem their Galleons for **ETH** by burning part or all of their tokens. The system charges commissions on each bet’s winnings (in Galleons) and a withdrawal fee (in ETH).

Additionally, there are **Wildcards** represented by non-fungible tokens (NFTs), which are granted to users who have lost a bet, providing them with advantages in future betting rounds. These Wildcards can be exchanged for a Bet Certificate from a lost round, plus a certain amount of Galleons.

---

## Project Diagram

The architecture and relationships between contracts were designed using **Astra**.  
You can find the diagram in the repository folder:  
`Diagrama del proyecto/`

---

## Repository Setup Steps

To clone the repository locally:

```bash
git clone https://github.com/IgnacioQuevedo/Casino_Descentralized.git
```

Install dependencies:

```bash
npm install
```

---

## Deployment Steps

Before deploying, create a `.env` file in the root directory with the following environment variables:

```bash
SEPOLIA_URL=<Your_Sepolia_Access_Point_URL>
ACCOUNT_ADDRESS=<Your_Wallet_Address>
PRIVATE_KEY=<Your_Private_Key>
```

Inside the `deploy.js` script, configure the same variables as in your tests.  
You must create an instance of the contract and call the **contract factory** using the path to the contract inside the `/contracts` directory, passing the signer obtained from:

```javascript
const [signer] = await ethers.getSigners();
```

---

## ⚠️ Unfulfilled Requirement

The unfulfilled requirement is the implementation of a `require` statement that reverts the transaction if the betting period associated with the certificate does not yet have a result, displaying the message `"Bet_not_resolved"`.  
This requirement is part of the **Mint** function in the **WildCard** contract.

Quoted specification:
> “@dev Revert if the betting period to which the certificate belongs has not yet been resolved.  
> Message: 'Bet_not_resolved'.”

---

## Smart Contract Addresses

| Contract          | Address |
|-------------------|----------------------------------------------------------|
| **BetCertificate** | `0x8EcAE880c0959Daa8A8395AFc6e5F01CE5d635c7` |
| **BettingContract** | `0x41480bCC5a2BBd4f69DED0B946A274c6cfB9a209` |
| **OwnersContract** | `0x593E0CCe92aEE31DBB129ddd5Ae9a1C511ae61Eb` |
| **WildCard** | `0x3c159F6C50FeB0F972a87E9FB272fd16d3c08BE5` |
| **Galeon** | `0x4a93185f41416314ae84f3f106Cb9Fdd5A41F4F1` |

---

## Technologies Used

- **Solidity** – Smart contract language  
- **Hardhat** – Development and testing framework  
- **Ethers.js / Web3.js** – Blockchain interaction  
- **Node.js** – Backend scripting and automation  
- **Sepolia Testnet** – Deployment network  
- **Metamask** – Wallet integration  

---

## License

This project is released under the **MIT License**.  
Feel free to use, modify, and share for educational or development purposes.
