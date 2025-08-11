import React from 'react';

export function ProgressBar({ 
  progress, 
  color = '#007bff', 
  height = 20, 
  animated = true,
  showLabel = false 
}) {
  const percentage = Math.min(100, Math.max(0, progress));

  return (
    <div style={{ ...styles.container, height: `${height}px` }}>
      <div 
        style={{
          ...styles.bar,
          width: `${percentage}%`,
          backgroundColor: color,
          transition: animated ? 'width 1s linear' : 'none'
        }}
      >
        {showLabel && (
          <span style={styles.label}>{Math.round(percentage)}%</span>
        )}
      </div>
    </div>
  );
}

export function CircularProgress({ 
  progress, 
  size = 120, 
  strokeWidth = 8,
  color = '#007bff',
  backgroundColor = '#e9ecef'
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div style={{ ...styles.circular, width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          stroke={backgroundColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 1s linear'
          }}
        />
      </svg>
      <div style={styles.circularLabel}>
        {Math.round(progress)}%
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    backgroundColor: '#e9ecef',
    borderRadius: '10px',
    overflow: 'hidden',
    position: 'relative'
  },
  bar: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  label: {
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold'
  },
  circular: {
    position: 'relative',
    display: 'inline-block'
  },
  circularLabel: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: '24px',
    fontWeight: 'bold'
  }
};