import React from 'react';

const EnhancedMetrics = ({ rowData, targetPower, targetStrokeRate, intervalData }) => {
  if (!rowData) {
    return (
      <div style={styles.container}>
        <div style={styles.waitingMessage}>
          <div style={styles.pulsingDot}></div>
          <span>Waiting for rower data...</span>
        </div>
      </div>
    );
  }

  const watts = rowData.additionalStrokeData?.strokePowerWatt || 0;
  const strokesPerMinute = rowData.additionalStatus1?.strokeRateSPM || 0;
  const heartRate = rowData.additionalStatus2?.heartRateBPM || 0;
  const distance = rowData.generalStatus?.distanceM || 0;
  const elapsedTime = rowData.generalStatus?.elapsedTimeSec || 0;
  const pace = rowData.additionalStatus1?.currentPaceSecPer500m || 0;
  const avgPower = rowData.additionalStatus1?.averagePowerWatt || 0;
  const calories = rowData.additionalStatus2?.caloriesKCal || 0;
  const dragFactor = rowData.additionalStatus1?.dragFactor || 0;

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPace = (secondsPer500m) => {
    if (secondsPer500m === 0) return '--:--';
    const mins = Math.floor(secondsPer500m / 60);
    const secs = Math.floor(secondsPer500m % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMetricStatus = (current, target, tolerance) => {
    if (!target) return 'neutral';
    const diff = Math.abs(current - target);
    if (diff <= tolerance) return 'good';
    if (diff <= tolerance * 2) return 'warning';
    return 'danger';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'good': return '#4ade80';
      case 'warning': return '#fbbf24';
      case 'danger': return '#f87171';
      default: return '#e5e7eb';
    }
  };

  const powerStatus = getMetricStatus(watts, targetPower, 10);
  const strokeStatus = getMetricStatus(strokesPerMinute, targetStrokeRate, 2);

  const getPerformanceIndicator = () => {
    if (!targetPower) return null;
    const diff = watts - targetPower;
    const percentage = (diff / targetPower) * 100;
    
    if (Math.abs(percentage) <= 5) {
      return { text: 'ON TARGET', color: '#4ade80' };
    } else if (percentage > 5) {
      return { text: `↑ ${Math.abs(percentage).toFixed(0)}% HIGH`, color: '#fbbf24' };
    } else {
      return { text: `↓ ${Math.abs(percentage).toFixed(0)}% LOW`, color: '#f87171' };
    }
  };

  const performanceIndicator = getPerformanceIndicator();

  return (
    <div style={styles.container}>
      {performanceIndicator && (
        <div style={{ ...styles.performanceBar, backgroundColor: performanceIndicator.color }}>
          {performanceIndicator.text}
        </div>
      )}

      <div style={styles.primaryMetrics}>
        <div style={styles.primaryMetric}>
          <div style={styles.metricIcon}>⚡</div>
          <div style={styles.metricContent}>
            <div style={styles.metricLabel}>POWER</div>
            <div style={{ ...styles.primaryValue, color: getStatusColor(powerStatus) }}>
              {watts}
            </div>
            <div style={styles.metricUnit}>watts</div>
            {targetPower && (
              <div style={styles.targetValue}>Target: {targetPower}W</div>
            )}
          </div>
        </div>

        <div style={styles.primaryMetric}>
          <div style={styles.metricIcon}>🚣</div>
          <div style={styles.metricContent}>
            <div style={styles.metricLabel}>STROKE RATE</div>
            <div style={{ ...styles.primaryValue, color: getStatusColor(strokeStatus) }}>
              {strokesPerMinute}
            </div>
            <div style={styles.metricUnit}>spm</div>
            {targetStrokeRate && (
              <div style={styles.targetValue}>Target: {targetStrokeRate}</div>
            )}
          </div>
        </div>

        <div style={styles.primaryMetric}>
          <div style={styles.metricIcon}>⏱️</div>
          <div style={styles.metricContent}>
            <div style={styles.metricLabel}>PACE</div>
            <div style={styles.primaryValue}>
              {formatPace(pace)}
            </div>
            <div style={styles.metricUnit}>/500m</div>
          </div>
        </div>

        {heartRate > 0 && (
          <div style={styles.primaryMetric}>
            <div style={styles.metricIcon}>❤️</div>
            <div style={styles.metricContent}>
              <div style={styles.metricLabel}>HEART RATE</div>
              <div style={styles.primaryValue}>
                {heartRate}
              </div>
              <div style={styles.metricUnit}>bpm</div>
            </div>
          </div>
        )}
      </div>

      <div style={styles.secondaryMetrics}>
        <div style={styles.secondaryMetric}>
          <span style={styles.secondaryLabel}>Distance</span>
          <span style={styles.secondaryValue}>{distance.toFixed(0)}m</span>
        </div>
        <div style={styles.secondaryMetric}>
          <span style={styles.secondaryLabel}>Time</span>
          <span style={styles.secondaryValue}>{formatTime(elapsedTime)}</span>
        </div>
        <div style={styles.secondaryMetric}>
          <span style={styles.secondaryLabel}>Avg Power</span>
          <span style={styles.secondaryValue}>{avgPower}W</span>
        </div>
        <div style={styles.secondaryMetric}>
          <span style={styles.secondaryLabel}>Calories</span>
          <span style={styles.secondaryValue}>{calories.toFixed(0)}</span>
        </div>
        {dragFactor > 0 && (
          <div style={styles.secondaryMetric}>
            <span style={styles.secondaryLabel}>Drag</span>
            <span style={styles.secondaryValue}>{dragFactor}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    borderRadius: '16px',
    padding: '24px',
    margin: '20px 0',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  waitingMessage: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '40px',
    color: '#94a3b8'
  },
  pulsingDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
  },
  performanceBar: {
    marginBottom: '20px',
    padding: '8px',
    borderRadius: '8px',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: '14px',
    color: '#0f172a',
    letterSpacing: '0.5px'
  },
  primaryMetrics: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  primaryMetric: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s ease',
    cursor: 'default'
  },
  metricIcon: {
    fontSize: '24px',
    marginTop: '4px'
  },
  metricContent: {
    flex: 1
  },
  metricLabel: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: '0.5px',
    marginBottom: '4px'
  },
  primaryValue: {
    fontSize: '36px',
    fontWeight: 'bold',
    lineHeight: '1',
    fontFamily: 'system-ui, -apple-system, "Segoe UI", monospace',
    transition: 'color 0.3s ease'
  },
  metricUnit: {
    fontSize: '14px',
    color: '#64748b',
    marginTop: '2px'
  },
  targetValue: {
    fontSize: '12px',
    color: '#94a3b8',
    marginTop: '8px',
    padding: '4px 8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    display: 'inline-block'
  },
  secondaryMetrics: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  secondaryMetric: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: '1 1 auto',
    minWidth: '80px'
  },
  secondaryLabel: {
    fontSize: '11px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  secondaryValue: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#e2e8f0'
  }
};

export default EnhancedMetrics;