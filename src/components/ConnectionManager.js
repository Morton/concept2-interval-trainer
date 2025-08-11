import React, { useState, useEffect } from 'react';

export function ConnectionManager({ 
  connected, 
  onConnect, 
  onDisconnect,
  autoRetry = true,
  maxRetries = 3 
}) {
  const [connectionState, setConnectionState] = useState('idle');
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState(null);

  const handleConnect = async () => {
    setConnectionState('connecting');
    setError(null);
    
    try {
      await onConnect();
      setConnectionState('connected');
      setRetryCount(0);
    } catch (err) {
      setError(err.message || 'Connection failed');
      setConnectionState('error');
      
      if (autoRetry && retryCount < maxRetries) {
        setRetryCount(prev => prev + 1);
        setTimeout(() => {
          handleConnect();
        }, 2000 * (retryCount + 1));
      }
    }
  };

  const handleDisconnect = async () => {
    try {
      await onDisconnect();
      setConnectionState('idle');
      setRetryCount(0);
      setError(null);
    } catch (err) {
      setError(err.message || 'Disconnect failed');
    }
  };

  useEffect(() => {
    setConnectionState(connected ? 'connected' : 'idle');
  }, [connected]);

  const getStatusColor = () => {
    switch (connectionState) {
      case 'connected': return '#28a745';
      case 'connecting': return '#ffc107';
      case 'error': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = () => {
    switch (connectionState) {
      case 'connected': return '✓ Connected to PM5';
      case 'connecting': return '⟳ Connecting...';
      case 'error': return '✗ Connection Failed';
      default: return '○ Not Connected';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.status}>
        <span style={{ ...styles.statusText, color: getStatusColor() }}>
          {getStatusText()}
        </span>
        {retryCount > 0 && connectionState === 'connecting' && (
          <span style={styles.retryText}>
            (Retry {retryCount}/{maxRetries})
          </span>
        )}
      </div>

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      <div style={styles.actions}>
        {connectionState === 'connected' ? (
          <button onClick={handleDisconnect} style={styles.disconnectButton}>
            Disconnect
          </button>
        ) : connectionState === 'connecting' ? (
          <button onClick={() => setConnectionState('idle')} style={styles.cancelButton}>
            Cancel
          </button>
        ) : (
          <button onClick={handleConnect} style={styles.connectButton}>
            Connect to Rower
          </button>
        )}
      </div>

      {connectionState === 'idle' && (
        <div style={styles.instructions}>
          <p style={styles.instructionText}>
            Make sure your Concept2 PM5 is turned on and Bluetooth is enabled.
          </p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px'
  },
  statusText: {
    fontSize: '16px',
    fontWeight: 'bold'
  },
  retryText: {
    fontSize: '14px',
    color: '#6c757d'
  },
  error: {
    padding: '10px',
    backgroundColor: '#f8d7da',
    color: '#721c24',
    borderRadius: '4px',
    marginBottom: '10px',
    fontSize: '14px'
  },
  actions: {
    display: 'flex',
    gap: '10px'
  },
  connectButton: {
    padding: '10px 20px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  disconnectButton: {
    padding: '10px 20px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  cancelButton: {
    padding: '10px 20px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '16px'
  },
  instructions: {
    marginTop: '15px',
    padding: '10px',
    backgroundColor: '#e7f3ff',
    borderRadius: '4px'
  },
  instructionText: {
    margin: 0,
    fontSize: '14px',
    color: '#004085'
  }
};