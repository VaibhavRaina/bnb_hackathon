# Quick Start - READY TO TEST!

## Current Status

- Backend: Running on http://localhost:5001
- Extension: Built and ready to load
- Smart Contract: Deployed at 0x32D6caB123cDA1478e522e2Ba28e5e7Db1a2E7B2
- Local EVM: Running at http://127.0.0.1:8545

## Load Extension in Chrome (2 minutes)

1. Open Chrome
2. Go to: `chrome://extensions/`
3. Enable "Developer mode" (toggle top right)
4. Click "Load unpacked"
5. Select folder: `/Users/vaibhavraina/Documents/test/txrewind/extension/dist`
6. TxRewind icon should appear

## Configure Phantom for Local Testing

1. Open Phantom wallet
2. Click hamburger menu (top left)
3. Settings > Developer Settings
4. Add Custom Network:
   - Network Name: **Local EVM**
   - RPC URL: **http://127.0.0.1:8545**
   - Chain ID: **31337**
   - Currency Symbol: **ETH**
5. Switch to Local EVM network

## Import Test Account

1. In Phantom, click "Add Wallet"
2. "Import Private Key"
3. Paste:
   ```
   0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
   ```
4. This account has 1000 ETH on local network

## Test TxRewind Now!

1. Open file: `/Users/vaibhavraina/Documents/test/txrewind/test-dapp.html`
2. Click "Connect Wallet"
3. Approve in Phantom
4. Click "Send 0.1 ETH"
5. Watch console (F12) for TxRewind logs

### Expected Behavior:

Browser console will show:
```
TxRewind: Injected script loaded
TxRewind: window.ethereum detected
TxRewind: Provider type - Phantom
TxRewind: Intercepting transaction tx_1_...
TxRewind: Simulation result { success: true }
TxRewind: Transaction will succeed, proceeding
```

## Test Failed Transaction

1. Click "Send Large Amount (Will Fail)"
2. TxRewind simulates and catches the error
3. Alert popup: "Transaction will fail! Insufficient balance. Proceed anyway?"
4. Click Cancel

This is the key feature - preventing failed transactions!

## Check Extension Stats

1. Click TxRewind icon in toolbar
2. Should show:
   - Your wallet address
   - Total Simulations: 2
   - Success Rate: 50%
   - Failed Prevented: 1
   - Gas Saved: ~0.00042 BNB

## Verify Backend

```bash
# Check simulations stored
curl http://localhost:5001/api/simulation/history/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# Check analytics
curl http://localhost:5001/api/analytics/stats/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## Everything Is Ready!

Backend: Running on port 5001
Extension: Built and ready to load
Contract: Deployed locally
Test page: test-dapp.html ready

Just load the extension and test with Phantom!
