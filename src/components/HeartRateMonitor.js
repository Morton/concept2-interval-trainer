import React from 'react';
import { useAppleWatchHeartRate } from '../useAppleWatchHeartRate';
import PrimaryButton from './atoms/PrimaryButton';
import MetricDisplay from './atoms/MetricDisplay';

/**
 * Heart Rate Monitor Component
 * Handles Apple Watch / Bluetooth LE heart rate device connection and display
 */
const HeartRateMonitor = ({ 
  className = '',
  showConnectionButton = true,
  compact = false,
  appleWatch = null // Accept external Apple Watch instance 
}) => {
  // Use external instance or create internal one
  const internalAppleWatch = useAppleWatchHeartRate();
  const watch = appleWatch || internalAppleWatch;
  
  const {
    connected,
    isConnecting,
    heartRate,
    sensorLocation,
    lastUpdated,
    connectionError,
    connect,
    disconnect
  } = watch;

  const handleConnectionToggle = async () => {
    if (connected) {
      disconnect();
    } else {
      try {
        await connect();
      } catch (error) {
        console.error('Failed to connect to heart rate monitor:', error);
      }
    }
  };

  const getHeartRateColor = () => {
    if (!heartRate) return 'default';
    if (heartRate > 180) return 'error';
    if (heartRate > 150) return 'warning';
    if (heartRate > 120) return 'primary';
    return 'success';
  };

  const getConnectionStatusText = () => {
    if (isConnecting) return 'Connecting...';
    if (connected && heartRate) return `❤️ ${heartRate} BPM`;
    if (connected) return '❤️ Connected';
    if (connectionError) return 'Connection Failed';
    return 'Not Connected';
  };

  const getLastUpdatedText = () => {
    if (!lastUpdated) return '';
    const secondsAgo = Math.floor((Date.now() - lastUpdated.getTime()) / 1000);
    if (secondsAgo < 5) return 'Just now';
    if (secondsAgo < 60) return `${secondsAgo}s ago`;
    return `${Math.floor(secondsAgo / 60)}m ago`;
  };

  if (compact) {
    return (
      <div className={`heart-rate-compact ${className}`}>
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-3)',
            background: connected ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${connected ? 'var(--success)' : 'var(--text-muted)'}`,
            minWidth: '120px'
          }}
        >
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: connected ? 'var(--success)' : 'var(--text-muted)',
              boxShadow: connected ? '0 0 8px var(--success)' : 'none',
              animation: connected && heartRate ? 'heartbeat 1s ease-in-out infinite' : 'none'
            }}
          />
          <span
            style={{
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-medium)',
              color: 'var(--text-primary)'
            }}
          >
            {getConnectionStatusText()}
          </span>
        </div>

        <style jsx>{`
          @keyframes heartbeat {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.2); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className={`heart-rate-monitor ${className}`}>
      <div
        style={{
          background: 'var(--dark-800)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4)',
          border: '1px solid var(--dark-600)'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-3)'
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--font-semibold)',
              color: 'var(--text-primary)'
            }}
          >
            Heart Rate Monitor
          </h3>
          
          {showConnectionButton && (
            <PrimaryButton
              label={connected ? 'Disconnect' : 'Connect Watch'}
              size="small"
              variant={connected ? 'secondary' : 'primary'}
              loading={isConnecting}
              onClick={handleConnectionToggle}
            />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            marginBottom: 'var(--space-3)'
          }}
        >
          {/* Connection Status Indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)'
            }}
          >
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: connected ? 'var(--success)' : 'var(--text-muted)',
                boxShadow: connected ? '0 0 10px var(--success)' : 'none',
                animation: connected && heartRate ? 'pulse 1s ease-in-out infinite' : 'none'
              }}
            />
            <span
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)'
              }}
            >
              {connected ? 'Apple Watch Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Heart Rate Display */}
        {connected && heartRate && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-4)',
              marginBottom: 'var(--space-3)'
            }}
          >
            <MetricDisplay
              value={heartRate}
              unit="BPM"
              variant="secondary"
              state={getHeartRateColor()}
              animated={true}
            />
            
            {sensorLocation && (
              <div
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}
              >
                {sensorLocation}
              </div>
            )}
          </div>
        )}

        {/* Last Updated */}
        {lastUpdated && (
          <div
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
              textAlign: 'right'
            }}
          >
            Last updated: {getLastUpdatedText()}
          </div>
        )}

        {/* Error Display */}
        {connectionError && (
          <div
            style={{
              marginTop: 'var(--space-3)',
              padding: 'var(--space-3)',
              background: 'rgba(239, 68, 68, 0.1)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--error)',
              fontSize: 'var(--text-sm)',
              color: 'var(--error)'
            }}
          >
            ⚠️ {connectionError}
          </div>
        )}

        {/* Instructions */}
        {!connected && !isConnecting && (
          <div
            style={{
              marginTop: 'var(--space-3)',
              padding: 'var(--space-3)',
              background: 'rgba(59, 130, 246, 0.1)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--primary-500)',
              fontSize: 'var(--text-sm)',
              color: 'var(--text-secondary)'
            }}
          >
            <div style={{ fontWeight: 'var(--font-medium)', marginBottom: 'var(--space-1)' }}>
              💡 Setup Instructions:
            </div>
            <ol style={{ margin: 0, paddingLeft: 'var(--space-4)' }}>
              <li>Open Settings app on Apple Watch</li>
              <li>Go to Privacy & Security → Bluetooth</li>
              <li>Turn ON "Share System Bluetooth"</li>
              <li>Click "Connect Watch" above</li>
            </ol>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
            transform: scale(1); 
          }
          50% { 
            opacity: 0.7; 
            transform: scale(1.1); 
          }
        }
      `}</style>
    </div>
  );
};

export default HeartRateMonitor;