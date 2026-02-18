const injectedScript = document.createElement('script');
injectedScript.src = chrome.runtime.getURL('src/injected.js');
injectedScript.onload = function() {
  this.remove();
};
(document.head || document.documentElement).appendChild(injectedScript);

window.addEventListener('message', async (event) => {
  if (event.source !== window) return;
  
  if (event.data.type === 'TXREWIND_INTERCEPT') {
    const transactionData = event.data.payload;
    
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'SIMULATE_TRANSACTION',
        payload: transactionData
      });

      window.postMessage({
        type: 'TXREWIND_RESULT',
        payload: response,
        originalTxId: event.data.txId
      }, '*');
    } catch (error) {
      console.error('TxRewind content script error:', error);
      window.postMessage({
        type: 'TXREWIND_RESULT',
        payload: {
          success: false,
          error: error.message
        },
        originalTxId: event.data.txId
      }, '*');
    }
  }
});

function detectAndStoreWallet(provider, providerName) {
  if (!provider) return;

  provider.on('accountsChanged', (accounts) => {
    if (accounts.length > 0) {
      chrome.storage.local.set({ 
        connectedAddress: accounts[0],
        walletType: providerName
      });
      console.log('TxRewind: Wallet connected', accounts[0], providerName);
    } else {
      chrome.storage.local.remove(['connectedAddress', 'walletType']);
      console.log('TxRewind: Wallet disconnected');
    }
  });

  provider.request({ method: 'eth_accounts' })
    .then(accounts => {
      if (accounts.length > 0) {
        chrome.storage.local.set({ 
          connectedAddress: accounts[0],
          walletType: providerName
        });
        console.log('TxRewind: Existing wallet detected', accounts[0], providerName);
      }
    })
    .catch(console.error);
}

if (window.phantom?.ethereum) {
  console.log('TxRewind: Phantom detected');
  detectAndStoreWallet(window.phantom.ethereum, 'Phantom');
}

if (typeof window.ethereum !== 'undefined') {
  const walletName = 
    window.ethereum.isPhantom ? 'Phantom' :
    window.ethereum.isMetaMask ? 'MetaMask' :
    window.ethereum.isTrust ? 'Trust Wallet' :
    window.ethereum.isCoinbaseWallet ? 'Coinbase' :
    'Unknown';
  
  console.log('TxRewind: window.ethereum detected as', walletName);
  detectAndStoreWallet(window.ethereum, walletName);
}
