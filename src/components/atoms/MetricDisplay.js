import React from 'react';

/**
 * MetricDisplay - Atomic component for displaying large numeric values
 * Based on COMPONENT_SPECS.md - Typography Components - MetricDisplay
 * 
 * @param {string|number} value - The metric value to display
 * @param {string} unit - Optional unit suffix (e.g., "W", "spm", "/500m")
 * @param {'primary'|'secondary'|'tertiary'} variant - Size variant
 * @param {'default'|'warning'|'success'|'error'} state - Visual state
 * @param {boolean} animated - Whether to animate changes
 * @param {string} className - Additional CSS classes
 */
const MetricDisplay = ({ 
  value = 0, 
  unit = '', 
  variant = 'primary', 
  state = 'default',
  animated = false,
  className = ''
}) => {
  const getVariantStyles = () => {
    const baseStyles = {
      fontFamily: 'var(--font-mono)',
      fontVariantNumeric: 'tabular-nums',
      fontWeight: 'var(--font-bold)',
      lineHeight: 'var(--leading-none)',
      color: 'var(--text-primary)',
      transition: animated ? 'all var(--transition-base)' : 'none'
    };

    switch (variant) {
      case 'primary':
        return {
          ...baseStyles,
          fontSize: 'var(--text-display-xl)', // 72px
        };
      case 'secondary':
        return {
          ...baseStyles,
          fontSize: 'var(--text-display-md)', // 48px
        };
      case 'tertiary':
        return {
          ...baseStyles,
          fontSize: 'var(--text-display-sm)', // 36px
        };
      default:
        return baseStyles;
    }
  };

  const getStateStyles = () => {
    switch (state) {
      case 'warning':
        return {
          color: 'var(--warning)',
          textShadow: 'var(--glow-ready)'
        };
      case 'success':
        return {
          color: 'var(--success)',
          textShadow: 'var(--glow-rest)'
        };
      case 'error':
        return {
          color: 'var(--error)',
          textShadow: 'var(--glow-work)'
        };
      default:
        return {};
    }
  };

  const formatValue = (val) => {
    if (typeof val === 'number') {
      // Handle different number formats
      if (val >= 10000) {
        return (val / 1000).toFixed(1) + 'k';
      }
      if (val % 1 !== 0) {
        return val.toFixed(1);
      }
      return val.toString();
    }
    return val;
  };

  const styles = {
    ...getVariantStyles(),
    ...getStateStyles()
  };

  return (
    <span 
      className={`metric-display ${className}`}
      style={styles}
      role="text"
      aria-label={unit ? `${value} ${unit}` : value}
    >
      {formatValue(value)}
      {unit && (
        <span 
          style={{
            fontSize: '0.4em',
            marginLeft: '0.25em',
            opacity: 0.8,
            fontWeight: 'var(--font-medium)'
          }}
        >
          {unit}
        </span>
      )}
    </span>
  );
};

export default MetricDisplay;