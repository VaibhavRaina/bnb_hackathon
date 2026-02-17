# Local Testing Guide

## Prerequisites

1. Node.js >= 18 installed
2. MongoDB installed and running
3. Chrome browser
4. MetaMask or similar Web3 wallet

## Step 1: Start MongoDB

```bash
# macOS with Homebrew
brew services start mongodb-community

# Or start manually
mongod --config /usr/local/etc/mongod.conf

# Verify MongoDB is running
mongo --eval "db.runCommand({ connectionStatus: 1 })"
```

## Step 2: Setup Environment

```bash
cd txrewind

# Copy environment file
cp .env.example .env

# Edit .env and fill in:
# - MONGODB_URI=mongodb://localhost:27017/txrewind
# - OPENAI_API_KEY=your_openai_key_here
# - Other variables from .env.example
```

## Step 3: Start Local Blockchain

The local EVM node is already running at http://127.0.0.1:8545

Contract deployed at: 0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2

## Step 4: Start Backend Server

```bash
cd backend

# Install dependencies
npm install

# Start development server
npm run dev
```

You should see:
```
MongoDB connected
Server running on port 5000
```

Test backend health:
```bash
curl http://localhost:5000/health
```

## Step 5: Build Chrome Extension

```bash
cd ../extension

# Install dependencies
npm install

# Build extension
npm run build
```

Build output will be in `extension/dist/`

## Step 6: Load Extension in Chrome

1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select `txrewind/extension/dist` folder
6. Extension should appear with TxRewind icon

## Step 7: Configure Wallet

1. Open MetaMask
2. Add Custom Network:
   - Network Name: Local EVM
   - RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency Symbol: ETH
3. Import test account (use one of Anvil's default accounts)

Anvil default accounts with private keys:
```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
```

## Step 8: Test Backend API

### Test Simulation Endpoint

```bash
curl -X POST http://localhost:5000/api/simulation/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "to": "0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2",
    "value": "0",
    "data": "0x",
    "chainId": 31337
  }'
```

Expected response:
```json
{
  "success": true,
  "simulationId": "...",
  "result": {
    "success": true,
    "gasUsed": "21000",
    "result": "0x",
    "error": null,
    "revertReason": null
  },
  "aiAnalysis": null
}
```

### Test Failed Transaction with AI Analysis

```bash
curl -X POST http://localhost:5000/api/simulation/simulate \
  -H "Content-Type: application/json" \
  -d '{
    "from": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    "to": "0x0000000000000000000000000000000000000000",
    "value": "1000000000000000000000000",
    "data": "0x",
    "chainId": 31337
  }'
```

This should fail and trigger AI analysis.

### Test Analytics

```bash
curl http://localhost:5000/api/analytics/stats/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

Expected response:
```json
{
  "success": true,
  "stats": {
    "totalSimulations": 2,
    "successfulSimulations": 1,
    "failedSimulations": 1,
    "totalGasSaved": 0,
    "successRate": 50
  }
}
```

## Step 9: Test Extension

### Open Extension Popup

1. Click TxRewind icon in Chrome toolbar
2. Extension should detect your wallet
3. Should show your address and stats

### Test Transaction Interception

1. Go to a test dApp or create simple HTML page:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Test dApp</title>
</head>
<body>
  <h1>Test Transaction</h1>
  <button id="sendBtn">Send Transaction</button>
  
  <script>
    document.getElementById('sendBtn').addEventListener('click', async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
          });
          
          const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
              from: accounts[0],
              to: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
              value: '0x16345785D8A0000', // 0.1 ETH
              gas: '0x5208',
            }],
          });
          
          console.log('Transaction hash:', txHash);
          alert('Transaction sent: ' + txHash);
        } catch (error) {
          console.error('Error:', error);
          alert('Error: ' + error.message);
        }
      } else {
        alert('Please install MetaMask!');
      }
    });
  </script>
</body>
</html>
```

Save as `test-dapp.html` and open in Chrome.

2. Click "Send Transaction"
3. TxRewind should intercept and simulate
4. Check browser console for simulation results

## Step 10: Debug Extension

### View Extension Logs

1. Go to `chrome://extensions/`
2. Find TxRewind extension
3. Click "Inspect views: service worker"
4. Opens DevTools for background script

### View Content Script Logs

1. Open any webpage
2. Open DevTools (F12)
3. Go to Console
4. Filter for "TxRewind" messages

### Test Message Passing

Open browser console and run:

```javascript
chrome.runtime.sendMessage({
  type: 'SIMULATE_TRANSACTION',
  payload: {
    from: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
    to: '0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2',
    value: '0',
    data: '0x',
    chainId: 31337
  }
}, (response) => {
  console.log('Response:', response);
});
```

## Step 11: Test Smart Contract Integration

### Deploy Test Token

```bash
cd contracts

# Create test token contract
cat > src/TestToken.sol << 'EOF'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract TestToken {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    string public name = "Test Token";
    string public symbol = "TEST";
    uint8 public decimals = 18;
    
    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        
        return true;
    }
}
EOF

forge create src/TestToken.sol:TestToken --rpc-url http://127.0.0.1:8545 --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### Test Batch Transaction

Use the deployed TestToken address and TransactionBatcher to test approve + swap in one transaction.

## Troubleshooting

### Backend won't start

```bash
# Check MongoDB is running
mongosh --eval "db.runCommand({ ping: 1 })"

# Check port 5000 is available
lsof -i :5000

# View backend logs
cd backend
npm run dev
```

### Extension won't load

```bash
# Rebuild extension
cd extension
rm -rf dist node_modules
npm install
npm run build

# Check for build errors
```

### Transactions not intercepting

1. Check extension is loaded: `chrome://extensions/`
2. Check background service worker is active
3. Check content script injected: DevTools > Sources > Content Scripts
4. Verify API endpoint in background.js: `http://localhost:5000/api`

### CORS errors

Update backend `src/server.js`:

```javascript
app.use(cors({
  origin: ['chrome-extension://*', 'http://localhost:*'],
  credentials: true
}));
```

### MongoDB connection failed

```bash
# Check MongoDB status
brew services list | grep mongodb

# View MongoDB logs
tail -f /usr/local/var/log/mongodb/mongo.log

# Restart MongoDB
brew services restart mongodb-community
```

## Testing Checklist

- [ ] MongoDB running
- [ ] Backend server started (port 5000)
- [ ] Local EVM node running (port 8545)
- [ ] Smart contracts deployed locally
- [ ] Extension built successfully
- [ ] Extension loaded in Chrome
- [ ] Wallet connected to local network
- [ ] Backend health check passes
- [ ] Simulation API works
- [ ] Analytics API works
- [ ] Extension popup displays stats
- [ ] Transaction interception works
- [ ] AI error analysis triggers on failed tx

## Success Criteria

When everything works:
1. Extension icon shows in Chrome toolbar
2. Opening extension displays wallet address and stats
3. Backend logs show incoming API requests
4. MongoDB contains simulation documents
5. Failed transactions trigger AI analysis
6. Extension console shows simulation results

## Next Steps

After local testing passes:
1. Deploy backend to production (Railway, Render)
2. Update extension API URL to production
3. Test on BSC testnet
4. Submit extension to Chrome Web Store
