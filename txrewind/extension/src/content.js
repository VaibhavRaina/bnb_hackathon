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
