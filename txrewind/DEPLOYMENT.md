# Deployment Guide

## Smart Contract Testing Results

All tests passed successfully on local EVM:

- testApproveAndSwap: Batch approve + swap operation
- testBatchEmitsEvent: Event emission verification
- testExecuteBatchRefundsExcess: ETH refund functionality
- testExecuteBatchRevertsOnFailedCall: Error handling
- testExecuteBatchRevertsOnInsufficientValue: Value validation
- testExecuteMultipleCalls: Multiple transaction batching
- testExecuteSingleCall: Single transaction execution
- testReceiveEther: ETH receiving capability

## Local EVM Deployment

Contract deployed at: `0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2`

RPC: http://127.0.0.1:8545

## BSC Testnet Deployment Steps

### 1. Get Testnet BNB

Visit one of these faucets:
- Official: https://www.bnbchain.org/en/testnet-faucet
- Bitbond: https://tokentool.bitbond.com/faucet/bsc-testnet

Paste your wallet address: `0x88653dc6fA2441a3c850Ec7361Bb212b227580Af`

### 2. Setup Environment

Copy `.env.example` to `.env` in the contracts folder:

```bash
cd contracts
cp ../.env.example .env
```

Fill in required values:
- PRIVATE_KEY: Your wallet private key
- BSC_TESTNET_RPC_URL: https://data-seed-prebsc-1-s1.binance.org:8545
- BSCSCAN_API_KEY: Get from https://bscscan.com/apis

### 3. Deploy Contract

Once you have testnet BNB, run:

```bash
forge script script/Deploy.s.sol --rpc-url $BSC_TESTNET_RPC_URL --broadcast --verify
```

### 4. Verify Contract

After deployment, verify on BscScan:

```bash
forge verify-contract <CONTRACT_ADDRESS> src/TransactionBatcher.sol:TransactionBatcher --chain bsc-testnet
```

## Backend Deployment

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Environment

Copy `.env.example` to `.env`:

```bash
cp ../.env.example .env
```

Fill in:
- MONGODB_URI: Your MongoDB connection string
- OPENAI_API_KEY: Your OpenAI API key
- BSC_TESTNET_RPC_URL: BSC testnet RPC

### 3. Start Server

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## Extension Deployment

### 1. Install Dependencies

```bash
cd extension
npm install
```

### 2. Build Extension

```bash
npm run build
```

### 3. Load in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/dist` folder

## Production Deployment Checklist

- [ ] Smart contracts audited
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] MongoDB database ready
- [ ] Backend server deployed (Railway, Render, AWS)
- [ ] Frontend built and tested
- [ ] Chrome extension submitted to store
- [ ] Documentation updated

## Contract Addresses

### Local EVM
- TransactionBatcher: 0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2

### BSC Testnet
- TransactionBatcher: (pending deployment with testnet BNB)

### BSC Mainnet
- TransactionBatcher: (not deployed yet)
