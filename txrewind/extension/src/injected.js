(function() {
  console.log('TxRewind: Injected script loaded');

  const originalProviders = new Map();
  let txCounter = 0;

  function wrapProvider(provider, providerName) {
    if (!provider || !provider.request) return provider;
    if (originalProviders.has(provider)) return provider;

    console.log(`TxRewind: Wrapping provider - ${providerName}`);
    originalProviders.set(provider, provider.request.bind(provider));

    const originalRequest = provider.request.bind(provider);

    provider.request = async function(args) {
      if (args.method === 'eth_sendTransaction') {
        const txId = `tx_${++txCounter}_${Date.now()}`;
        console.log(`TxRewind: Intercepting transaction ${txId}`, args);

        try {
          const params = args.params[0];
          const accounts = await originalRequest({ method: 'eth_accounts' });
          const chainId = await originalRequest({ method: 'eth_chainId' });

          const transactionData = {
            from: params.from || accounts[0],
            to: params.to,
            value: params.value || '0x0',
            data: params.data || '0x',
            chainId: parseInt(chainId, 16),
            gasLimit: params.gas
          };

          console.log('TxRewind: Sending to content script for simulation', transactionData);

          window.postMessage({
            type: 'TXREWIND_INTERCEPT',
            payload: transactionData,
            txId: txId
          }, '*');

          return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
              console.log('TxRewind: Simulation timeout, proceeding with transaction');
              originalRequest(args).then(resolve).catch(reject);
            }, 5000);

            const messageHandler = (event) => {
              if (event.source !== window) return;
              if (event.data.type === 'TXREWIND_RESULT' && event.data.originalTxId === txId) {
                clearTimeout(timeout);
                window.removeEventListener('message', messageHandler);

                const result = event.data.payload;
                console.log('TxRewind: Simulation result', result);

                if (result.success && result.result) {
                  if (result.result.success) {
                    console.log('TxRewind: Transaction will succeed, proceeding');
                    originalRequest(args).then(resolve).catch(reject);
                  } else {
                    console.warn('TxRewind: Transaction will fail', result.result.error);
                    
                    if (result.aiAnalysis) {
                      const message = `Transaction will fail!\n\n${result.aiAnalysis.explanation}\n\nSuggestion: ${result.aiAnalysis.suggestion}`;
                      
                      if (confirm(message + '\n\nDo you want to proceed anyway?')) {
                        originalRequest(args).then(resolve).catch(reject);
                      } else {
                        reject(new Error('Transaction cancelled by user'));
                      }
                    } else {
                      if (confirm(`Transaction will fail: ${result.result.error}\n\nProceed anyway?`)) {
                        originalRequest(args).then(resolve).catch(reject);
                      } else {
                        reject(new Error('Transaction cancelled by user'));
                      }
                    }
                  }
                } else {
                  console.log('TxRewind: Simulation service unavailable, proceeding');
                  originalRequest(args).then(resolve).catch(reject);
                }
              }
            };

            window.addEventListener('message', messageHandler);
          });
        } catch (error) {
          console.error('TxRewind: Error in interception', error);
          return originalRequest(args);
        }
      }

      return originalRequest(args);
    };

    return provider;
  }

  function initializeEIP6963() {
    const detectedProviders = new Map();

    window.addEventListener('eip6963:announceProvider', (event) => {
      const { info, provider } = event.detail;
      console.log(`TxRewind: EIP-6963 provider detected - ${info.name} (${info.rdns})`);
      
      detectedProviders.set(info.rdns, event.detail);
      wrapProvider(provider, info.name);
    });

    window.dispatchEvent(new Event('eip6963:requestProvider'));
  }

  function wrapWindowEthereum() {
    if (window.phantom?.ethereum) {
      console.log('TxRewind: Phantom wallet detected at window.phantom.ethereum');
      wrapProvider(window.phantom.ethereum, 'Phantom');
    }
    
    if (typeof window.ethereum !== 'undefined') {
      console.log('TxRewind: window.ethereum detected');
      
      const provider = window.ethereum;
      
      const providerInfo = {
        isPhantom: provider.isPhantom,
        isMetaMask: provider.isMetaMask,
        isTrust: provider.isTrust,
        isCoinbaseWallet: provider.isCoinbaseWallet,
        isRabby: provider.isRabby,
        isTokenPocket: provider.isTokenPocket
      };
      
      const providerName = Object.keys(providerInfo).find(key => providerInfo[key]) || 'Unknown';
      console.log(`TxRewind: Provider type - ${providerName}`);
      
      wrapProvider(window.ethereum, providerName);

      if (window.ethereum.providers && Array.isArray(window.ethereum.providers)) {
        console.log(`TxRewind: Multiple providers detected (${window.ethereum.providers.length})`);
        window.ethereum.providers.forEach((provider, index) => {
          wrapProvider(provider, `Provider ${index}`);
        });
      }
    }
  }

  function observeEthereumInjection() {
    const checkInterval = setInterval(() => {
      if (window.phantom?.ethereum || typeof window.ethereum !== 'undefined') {
        clearInterval(checkInterval);
        wrapWindowEthereum();
      }
    }, 100);

    setTimeout(() => {
      clearInterval(checkInterval);
      wrapWindowEthereum();
    }, 3000);
  }

  initializeEIP6963();
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => observeEthereumInjection(), 100);
    });
  } else {
    setTimeout(() => observeEthereumInjection(), 100);
  }

  console.log('TxRewind: Ready to intercept transactions');
})();
