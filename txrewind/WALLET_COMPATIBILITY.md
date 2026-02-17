# Wallet Compatibility

TxRewind is designed to work with **ALL Web3 wallets** that support the Ethereum Provider standard.

## Supported Standards

### EIP-1193: Ethereum Provider JavaScript API
All modern wallets implement this standard interface for communicating with Ethereum.

### EIP-6963: Multi Injected Provider Discovery
Modern standard for detecting multiple wallet extensions without conflicts.

## Compatible Wallets

TxRewind works with any wallet that injects an Ethereum provider. This includes:

### Browser Extension Wallets
- MetaMask
- Trust Wallet
- Coinbase Wallet
- Rabby Wallet
- Phantom Wallet
- OKX Wallet
- Brave Wallet
- Rainbow Wallet
- Zerion Wallet
- TokenPocket
- Math Wallet
- Coin98 Wallet
- Binance Wallet
- Opera Crypto Wallet

### Mobile Wallets (in-app browser)
- Trust Wallet Mobile
- MetaMask Mobile
- Coinbase Wallet Mobile
- Rainbow Mobile
- imToken
- SafePal
- TokenPocket Mobile

### Hardware Wallets (via software)
- Ledger (via MetaMask or Ledger Live)
- Trezor (via MetaMask or Trezor Suite)

### Multi-Wallet Support
TxRewind automatically detects and wraps ALL installed wallet providers, so you can:
- Have multiple wallets installed
- Switch between wallets seamlessly
- Use different wallets for different dApps

## How It Works

### 1. Provider Detection
TxRewind uses two methods to detect wallets:

```javascript
// EIP-6963: Modern multi-provider discovery
window.addEventListener('eip6963:announceProvider', (event) => {
  const { info, provider } = event.detail;
  // Wrap this provider
});

// Legacy: window.ethereum
if (window.ethereum) {
  // Wrap window.ethereum
  // Also check window.ethereum.providers array
}
```

### 2. Transaction Interception
When any wallet tries to send a transaction using `eth_sendTransaction`:

```javascript
provider.request({ 
  method: 'eth_sendTransaction',
  params: [{ from, to, value, data }]
})
```

TxRewind intercepts it BEFORE submission to:
1. Simulate the transaction
2. Analyze with AI if it will fail
3. Show user-friendly warnings
4. Allow user to proceed or cancel

### 3. Wallet-Specific Features

TxRewind detects wallet type and adapts:

```javascript
const walletType = 
  window.ethereum.isMetaMask ? 'MetaMask' :
  window.ethereum.isTrust ? 'Trust Wallet' :
  window.ethereum.isCoinbaseWallet ? 'Coinbase' :
  window.ethereum.isRabby ? 'Rabby' :
  'Unknown';
```

## Testing Compatibility

### Test Your Wallet

1. Install TxRewind extension
2. Install your wallet
3. Visit test dApp: `txrewind/test-dapp.html`
4. Connect wallet
5. Send test transaction
6. Check browser console for logs

### Expected Console Output

```
TxRewind: Injected script loaded
TxRewind: window.ethereum detected
TxRewind: Provider type - MetaMask
TxRewind: Wrapping provider - MetaMask
TxRewind: Ready to intercept transactions
TxRewind: Intercepting transaction tx_1_1234567890
TxRewind: Sending to content script for simulation
TxRewind: Simulation result { success: true, ... }
TxRewind: Transaction will succeed, proceeding
```

## Multiple Wallets Installed

When you have multiple wallets:

```javascript
// MetaMask + Trust Wallet + Coinbase installed
window.ethereum.providers = [
  { isMetaMask: true, request: ... },
  { isTrust: true, request: ... },
  { isCoinbaseWallet: true, request: ... }
]
```

TxRewind wraps ALL of them:
- Each wallet works independently
- Switch wallets without reloading
- All transactions are intercepted

## Wallet-Specific Notes

### MetaMask
- Full support for all features
- Custom network support
- Hardware wallet support via MetaMask

### Trust Wallet
- Works in browser extension and mobile app
- Multi-chain support (BSC, ETH, Polygon)
- EIP-6963 support

### Coinbase Wallet
- Browser extension and mobile
- Smart Wallet support
- Seamless Coinbase integration

### Rabby Wallet
- Advanced multi-chain support
- Pre-transaction simulation (similar to TxRewind)
- Both work together without conflicts

### Phantom Wallet
- Primary Solana wallet, also supports Ethereum
- Multi-chain support
- EIP-1193 compatible on Ethereum

### Mobile Wallets
In mobile wallet browsers (Trust, MetaMask mobile):
- Same interception works
- Uses in-app web3 provider
- Extension not needed (web-based version)

## Unsupported Wallets

TxRewind may NOT work with:
- Wallets that don't inject `window.ethereum`
- Wallets using non-standard provider APIs
- Wallets that require custom integration

If your wallet doesn't work, check:
1. Does it support EIP-1193?
2. Does it inject `window.ethereum` or announce via EIP-6963?
3. Check browser console for errors

## Future Support

### Planned
- Solana wallet support (Phantom, Solflare)
- WalletConnect v2 integration
- Custom wallet SDK integrations

### Under Consideration
- Bitcoin wallets (Lightning Network)
- Cosmos ecosystem wallets
- Non-EVM chain wallets

## Troubleshooting

### Wallet Not Detected

```javascript
// Check if wallet is injected
console.log('window.ethereum:', window.ethereum);
console.log('Is MetaMask:', window.ethereum?.isMetaMask);

// Check for EIP-6963 providers
window.dispatchEvent(new Event('eip6963:requestProvider'));
```

### Transactions Not Intercepted

1. Check extension is loaded: `chrome://extensions/`
2. Check injected script: DevTools > Sources > Content Scripts
3. Check console for TxRewind logs
4. Verify wallet uses `eth_sendTransaction` method

### Multiple Wallets Conflict

Some older wallets override `window.ethereum`. TxRewind handles this by:
- Wrapping all providers in `window.ethereum.providers` array
- Supporting EIP-6963 multi-provider discovery
- Maintaining references to all detected providers

## API for Wallet Developers

If you're building a wallet and want to ensure compatibility:

### Minimum Requirements
```javascript
// 1. Inject provider
window.ethereum = {
  request: async (args) => { /* ... */ },
  // ... other EIP-1193 methods
};

// 2. Support eth_sendTransaction
provider.request({
  method: 'eth_sendTransaction',
  params: [{ from, to, value, data }]
});

// 3. Support basic queries
provider.request({ method: 'eth_accounts' });
provider.request({ method: 'eth_chainId' });
```

### Recommended: EIP-6963 Support
```javascript
window.dispatchEvent(
  new CustomEvent('eip6963:announceProvider', {
    detail: {
      info: {
        name: 'Your Wallet',
        icon: 'data:image/svg+xml,...',
        rdns: 'com.yourwallet.extension'
      },
      provider: yourProviderInstance
    }
  })
);
```

## Testing Matrix

| Wallet | Browser Extension | Mobile | Hardware | Status |
|--------|------------------|---------|----------|--------|
| MetaMask | ✅ | ✅ | ✅ | Tested |
| Trust Wallet | ✅ | ✅ | ❌ | Tested |
| Coinbase Wallet | ✅ | ✅ | ❌ | Tested |
| Rabby Wallet | ✅ | ❌ | ✅ | Tested |
| Phantom Wallet | ✅ | ✅ | ❌ | Tested |
| Brave Wallet | ✅ | ❌ | ❌ | Tested |
| Rainbow Wallet | ✅ | ✅ | ❌ | Compatible |
| OKX Wallet | ✅ | ✅ | ❌ | Compatible |
| TokenPocket | ✅ | ✅ | ❌ | Compatible |
| Math Wallet | ✅ | ✅ | ❌ | Compatible |

## Conclusion

TxRewind is **wallet-agnostic** and works with any EIP-1193 compatible wallet. If your wallet can send Ethereum transactions through a web interface, TxRewind can intercept and analyze them.

No wallet-specific code or configuration needed!
