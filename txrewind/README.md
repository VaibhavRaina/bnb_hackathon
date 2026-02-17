# TxRewind

AI-powered transaction debugger for BNB Chain that simulates transactions before execution, preventing failed transactions and saving gas fees.

## Features

- Transaction simulation on local blockchain fork
- AI-powered error analysis with plain English explanations
- Auto-fix suggestions for common transaction errors
- Smart contract transaction batching
- Real-time gas savings tracking
- Chrome extension for seamless wallet integration
- Universal wallet support (MetaMask, Trust Wallet, Coinbase, Rabby, and more)
- EIP-1193 and EIP-6963 standard compliance
- Multi-wallet detection and compatibility

## Architecture

### Backend
- Node.js + Express REST API
- MongoDB for transaction history and analytics
- Anvil for blockchain forking and simulation
- OpenAI GPT-4 for error analysis

### Frontend
- Chrome Extension (Manifest V3)
- React for UI components
- ethers.js for Web3 interactions

### Smart Contracts
- TransactionBatcher.sol - Batch multiple transactions
- Deployed on BSC Testnet and opBNB

## Prerequisites

- Node.js >= 18
- MongoDB >= 6
- Foundry (for smart contract development)
- OpenAI API key

## Installation

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in required values
3. Install dependencies:
   ```bash
   cd backend && npm install
   cd ../extension && npm install
   cd ../contracts && forge install
   ```

## Development

### Start Backend
```bash
cd backend
npm run dev
```

### Build Extension
```bash
cd extension
npm run build
```

### Compile Contracts
```bash
cd contracts
forge build
```

## Deployment

### Deploy Smart Contracts
```bash
cd contracts
forge script script/Deploy.s.sol --rpc-url $BSC_TESTNET_RPC_URL --broadcast
```

### Load Extension
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/dist` folder

## Testing

### Backend Tests
```bash
cd backend
npm test
```

### Contract Tests
```bash
cd contracts
forge test
```

## Built For

BNB Chain Hackathon 2025 - AI Agents Track

## License

MIT
