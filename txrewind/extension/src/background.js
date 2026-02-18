const API_BASE_URL = 'http://localhost:5001/api';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'SIMULATE_TRANSACTION') {
    handleSimulation(request.payload)
      .then(sendResponse)
      .catch(error => {
        console.error('Simulation error:', error);
        sendResponse({
          success: false,
          error: error.message
        });
      });
    return true;
  }

  if (request.type === 'GET_STATS') {
    handleGetStats(request.address)
      .then(sendResponse)
      .catch(error => {
        console.error('Stats error:', error);
        sendResponse({
          success: false,
          error: error.message
        });
      });
    return true;
  }

  if (request.type === 'CONNECT_WALLET_REQUEST') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, {
          type: 'CONNECT_WALLET'
        }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({
              success: false,
              error: 'Cannot access wallet. Please open a webpage first.'
            });
          } else {
            sendResponse({
              success: true,
              address: response?.address || null
            });
          }
        });
      } else {
        sendResponse({
          success: false,
          error: 'No active tab found'
        });
      }
    });
    return true;
  }
});

async function handleSimulation(transactionData) {
  try {
    const response = await fetch(`${API_BASE_URL}/simulation/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(transactionData)
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Failed to simulate transaction: ${error.message}`);
  }
}

async function handleGetStats(address) {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics/stats/${address}`);

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(`Failed to fetch stats: ${error.message}`);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('TxRewind extension installed');
});
