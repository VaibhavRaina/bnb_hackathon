import { useState, useEffect } from 'react';

function App() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    detectWalletAddress();
  }, []);

  const detectWalletAddress = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ 
          method: 'eth_accounts' 
        });
        
        if (accounts.length > 0) {
          const userAddress = accounts[0];
          setAddress(userAddress);
          await fetchStats(userAddress);
        } else {
          setError('No wallet connected');
          setLoading(false);
        }
      } else {
        setError('No Web3 wallet detected');
        setLoading(false);
      }
    } catch (err) {
      console.error('Error detecting wallet:', err);
      setError('Failed to detect wallet');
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
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const connectWallet = async () => {
    try {
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        
        if (accounts.length > 0) {
          const userAddress = accounts[0];
          setAddress(userAddress);
          setError(null);
          setLoading(true);
          await fetchStats(userAddress);
        }
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError('Failed to connect wallet');
    }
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
          <button onClick={connectWallet} className="btn-primary">
            Connect Wallet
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
          <p className="label">Connected Address</p>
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
