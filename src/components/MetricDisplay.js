import React from 'react';

export function MetricDisplay({ label, value, unit, target, color }) {
  const getValueColor = () => {
    if (color) return color;
    if (!target) return '#212529';
    
    const numValue = parseFloat(value);
    const diff = Math.abs(numValue - target);
    const threshold = target * 0.1;
    
    if (diff <= threshold * 0.5) return '#28a745';
    if (diff <= threshold) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div style={styles.container}>
      <div style={styles.label}>{label}</div>
      <div style={{ ...styles.value, color: getValueColor() }}>
        {value}{unit && <span style={styles.unit}>{unit}</span>}
      </div>
      {target && (
        <div style={styles.target}>Target: {target}{unit}</div>
      )}
    </div>
  );
}

export function MetricGrid({ children }) {
  return (
    <div style={styles.grid}>
      {children}
    </div>
  );
}

export function CompactMetric({ label, value, unit }) {
  return (
    <div style={styles.compactContainer}>
      <span style={styles.compactLabel}>{label}:</span>
      <span style={styles.compactValue}>
        {value}{unit && <span style={styles.compactUnit}>{unit}</span>}
      </span>
    </div>
  );
}

const styles = {
  container: {
    textAlign: 'center',
    padding: '10px'
  },
  label: {
    fontSize: '12px',
    color: '#6c757d',
    marginBottom: '5px',
    textTransform: 'uppercase',
    fontWeight: '500'
  },
  value: {
    fontSize: '28px',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    lineHeight: 1.2
  },
  unit: {
    fontSize: '18px',
    marginLeft: '4px',
    fontWeight: 'normal'
  },
  target: {
    fontSize: '12px',
    color: '#6c757d',
    marginTop: '5px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px',
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  compactContainer: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: '5px'
  },
  compactLabel: {
    fontSize: '14px',
    color: '#6c757d'
  },
  compactValue: {
    fontSize: '16px',
    fontWeight: 'bold',
    fontFamily: 'monospace'
  },
  compactUnit: {
    fontSize: '14px',
    marginLeft: '2px',
    fontWeight: 'normal'
  }
};