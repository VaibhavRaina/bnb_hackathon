import { useState, useEffect } from 'react';

function App() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState(null);
  const [error, setError] = useState(null);
  const [walletType, setWalletType] = useState(null);

  useEffect(() => {
    loadStoredAddress();
  }, []);

  const loadStoredAddress = async () => {
    try {
      chrome.storage.local.get(['connectedAddress', 'walletType'], async (result) => {
        if (result.connectedAddress) {
          setAddress(result.connectedAddress);
          setWalletType(result.walletType);
          await fetchStats(result.connectedAddress);
        } else {
          setError('No wallet connected. Open a webpage and connect your wallet.');
          setLoading(false);
        }
      });
    } catch (err) {
      console.error('Error loading address:', err);
      setError('Failed to load wallet data');
      setLoading(false);
    }
  };

  const fetchStats = async (userAddress) => {
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'GET_STATS',
        address: userAddress
      });

      if (response.success) {
        setStats(response.stats);
      } else {
        setError(response.error || 'Failed to fetch stats');
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      setStats({
        totalSimulations: 0,
        successfulSimulations: 0,
        failedSimulations: 0,
        totalGasSaved: 0,
        successRate: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const openTestPage = () => {
    chrome.tabs.create({
      url: 'https://app.uniswap.org'
    });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <h1>TxRewind</h1>
          <p className="subtitle">AI Transaction Debugger</p>
        </div>
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (error && !address) {
    return (
      <div className="container">
        <div className="header">
          <h1>TxRewind</h1>
          <p className="subtitle">AI Transaction Debugger</p>
        </div>
        <div className="error-state">
          <p>{error}</p>
          <p style={{ fontSize: '12px', marginTop: '12px', color: '#718096' }}>
            TxRewind intercepts transactions automatically once you connect your wallet on any dApp.
          </p>
          <button onClick={openTestPage} className="btn-primary">
            Open Uniswap to Test
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>TxRewind</h1>
        <p className="subtitle">AI Transaction Debugger</p>
      </div>

      {address && (
        <div className="address-section">
          <p className="label">Connected {walletType || 'Wallet'}</p>
          <p className="address">{address.substring(0, 6)}...{address.substring(38)}</p>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total Simulations</p>
            <p className="stat-value">{stats.totalSimulations || 0}</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Success Rate</p>
            <p className="stat-value">{stats.successRate || 0}%</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Failed Prevented</p>
            <p className="stat-value">{stats.failedSimulations || 0}</p>
          </div>

          <div className="stat-card highlight">
            <p className="stat-label">Gas Saved</p>
            <p className="stat-value">{(stats.totalGasSaved || 0).toFixed(6)} BNB</p>
          </div>
        </div>
      )}

      <div className="info-section">
        <h3>How it works</h3>
        <ul>
          <li>TxRewind intercepts transactions before submission</li>
          <li>AI analyzes and simulates on local fork</li>
          <li>Get instant feedback and auto-fix suggestions</li>
          <li>Save gas fees by preventing failed transactions</li>
        </ul>
      </div>

      <div className="footer">
        <p>Built for BNB Chain</p>
      </div>
    </div>
  );
}

export default App;
