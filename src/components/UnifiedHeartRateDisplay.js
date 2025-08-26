import React from 'react';
import MetricDisplay from './atoms/MetricDisplay';

/**
 * Unified Heart Rate Display Component
 * Shows heart rate from the best available source with source indication
 */
const UnifiedHeartRateDisplay = ({ 
  heartRateManager, 
  variant = 'tertiary',
  showSource = true,
  compact = false,
  className = '' 
}) => {
  const { 
    heartRate, 
    zone, 
    sourceInfo, 
    hasMultipleSources, 
    availableSources,
    lastUpdated 
  } = heartRateManager;

  const getLastUpdatedText = () => {
    if (!lastUpdated) return '';
    const secondsAgo = Math.floor((Date.now() - lastUpdated.getTime()) / 1000);
    if (secondsAgo < 5) return 'now';
    if (secondsAgo < 60) return `${secondsAgo}s`;
    return `${Math.floor(secondsAgo / 60)}m`;
  };

  const getZoneColor = () => {
    switch (zone.color) {
      case 'success': return 'success';
      case 'warning': return 'warning'; 
      case 'error': return 'error';
      case 'primary': return 'primary';
      default: return 'default';
    }
  };

  if (compact) {
    return (
      <div 
        className={`unified-heart-rate-compact ${className}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: 'var(--space-2)',
          background: heartRate ? 'rgba(239, 68, 68, 0.1)' : 'rgba(107, 114, 128, 0.1)',
          borderRadius: 'var(--radius-md)',
          border: `1px solid ${heartRate ? 'var(--error)' : 'var(--text-muted)'}`,
          minWidth: '100px'
        }}
      >
        {/* Heart Rate Value */}
        {heartRate ? (
          <>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: 'var(--error)',
                animation: 'heartbeat 1s ease-in-out infinite'
              }}
            />
            <span
              style={{
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--font-semibold)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)'
              }}
            >
              {heartRate} BPM
            </span>
            {showSource && (
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)'
                }}
                title={`Source: ${sourceInfo.name}`}
              >
                {sourceInfo.icon}
              </span>
            )}
          </>
        ) : (
          <span
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)'
            }}
          >
            No HR
          </span>
        )}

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
    <div className={`unified-heart-rate ${className}`}>
      {heartRate ? (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              marginBottom: showSource ? 'var(--space-2)' : 0
            }}
          >
            <MetricDisplay
              value={heartRate}
              unit="BPM"
              variant={variant}
              state={getZoneColor()}
              animated={true}
            />
            
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-1)'
              }}
            >
              <div
                style={{
                  padding: 'var(--space-1) var(--space-2)',
                  background: `var(--${zone.color === 'default' ? 'dark-700' : zone.color})`,
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--font-medium)',
                  color: 'white',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}
              >
                Zone {zone.zone}: {zone.name}
              </div>
            </div>
          </div>

          {/* Source Information */}
          {showSource && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)',
                marginTop: 'var(--space-2)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                <span>{sourceInfo.icon}</span>
                <span>{sourceInfo.name}</span>
                {hasMultipleSources && (
                  <span
                    style={{
                      background: 'var(--warning)',
                      color: 'white',
                      padding: '1px var(--space-1)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '10px'
                    }}
                    title={`Multiple sources available: ${availableSources.map(s => s.name).join(', ')}`}
                  >
                    MULTI
                  </span>
                )}
              </div>
              
              <div>
                Updated {getLastUpdatedText()}
              </div>
            </div>
          )}

          {/* Multiple Sources Debug Info */}
          {hasMultipleSources && (
            <details
              style={{
                marginTop: 'var(--space-2)',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-muted)'
              }}
            >
              <summary style={{ cursor: 'pointer' }}>
                📊 Multiple Sources ({availableSources.length})
              </summary>
              <div style={{ marginTop: 'var(--space-2)' }}>
                {availableSources.map((source, index) => (
                  <div
                    key={source.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: 'var(--space-1)',
                      background: index === 0 ? 'var(--success)' : 'var(--dark-700)',
                      color: index === 0 ? 'white' : 'var(--text-secondary)',
                      marginBottom: 'var(--space-1)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <span>{source.name} {index === 0 ? '(Active)' : ''}</span>
                    <span>{source.value} BPM</span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-4)',
            background: 'rgba(107, 114, 128, 0.1)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--text-muted)'
          }}
        >
          <div
            style={{
              fontSize: 'var(--text-lg)',
              color: 'var(--text-muted)'
            }}
          >
            💤
          </div>
          <div
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-muted)',
              textAlign: 'center'
            }}
          >
            No Heart Rate Data
            <br />
            <span style={{ fontSize: 'var(--text-xs)' }}>
              Connect a heart rate monitor
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedHeartRateDisplay;