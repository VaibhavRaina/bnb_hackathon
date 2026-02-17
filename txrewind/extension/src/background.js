const API_BASE_URL = 'http://localhost:5000/api';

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
