import React from 'react';

/**
 * TimerDisplay - Atomic component for displaying time values
 * Based on COMPONENT_SPECS.md - Molecules - Timer Display
 * 
 * @param {number} time - Time in seconds
 * @param {'MM:SS'|'HH:MM:SS'|'MM:SS.ms'} format - Time format
 * @param {'primary'|'secondary'|'tertiary'} variant - Size variant
 * @param {'default'|'warning'|'error'|'success'} state - Visual state
 * @param {string} label - Context label (e.g., "REMAINING", "ELAPSED")
 * @param {boolean} animated - Whether to animate time changes
 * @param {boolean} showProgress - Whether to show circular progress ring
 * @param {number} maxTime - Maximum time for progress calculation
 * @param {string} className - Additional CSS classes
 */
const TimerDisplay = ({ 
  time = 0,
  format = 'MM:SS',
  variant = 'primary',
  state = 'default',
  label = '',
  animated = true,
  showProgress = false,
  maxTime = 0,
  className = ''
}) => {
  const formatTime = (seconds) => {
    const absSeconds = Math.abs(seconds);
    const hours = Math.floor(absSeconds / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const secs = Math.floor(absSeconds % 60);
    const milliseconds = Math.floor((absSeconds % 1) * 100);

    const sign = seconds < 0 ? '-' : '';

    switch (format) {
      case 'HH:MM:SS':
        return `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      case 'MM:SS.ms':
        // For MM:SS.ms format, show total minutes (can be > 60)
        const totalMinutesMs = Math.floor(absSeconds / 60);
        return `${sign}${totalMinutesMs.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
      default: // MM:SS
        // For MM:SS format, show total minutes (can be > 60)
        const totalMinutes = Math.floor(absSeconds / 60);
        const remainingSecs = Math.floor(absSeconds % 60);
        return `${sign}${totalMinutes.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
    }
  };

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
    const flashClass = time <= 10 && time > 0 ? 'timer-flash' : '';
    
    switch (state) {
      case 'warning':
        return {
          color: 'var(--warning)',
          textShadow: 'var(--glow-ready)',
          className: flashClass
        };
      case 'error':
        return {
          color: 'var(--error)',
          textShadow: 'var(--glow-work)',
          className: flashClass
        };
      case 'success':
        return {
          color: 'var(--success)',
          textShadow: 'var(--glow-rest)',
          className: ''
        };
      default:
        return {
          className: time <= 10 && time > 0 ? 'timer-warning' : ''
        };
    }
  };

  const styles = {
    ...getVariantStyles(),
    ...getStateStyles()
  };

  const progressPercentage = maxTime > 0 ? ((maxTime - time) / maxTime) * 100 : 0;

  return (
    <div 
      className={`timer-display ${className} ${styles.className || ''}`}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: label ? 'var(--space-2)' : '0'
      }}
    >
      {showProgress && maxTime > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '120px',
            height: '120px',
            zIndex: 0
          }}
        >
          <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
            {/* Background circle */}
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke="var(--dark-600)"
              strokeWidth="4"
              fill="transparent"
            />
            {/* Progress circle */}
            <circle
              cx="60"
              cy="60"
              r="50"
              stroke="var(--primary-500)"
              strokeWidth="4"
              fill="transparent"
              strokeDasharray={314.16} // 2 * PI * 50
              strokeDashoffset={314.16 - (progressPercentage / 100) * 314.16}
              strokeLinecap="round"
              style={{
                transition: animated ? 'stroke-dashoffset var(--transition-slow)' : 'none',
                filter: 'drop-shadow(var(--glow-primary))'
              }}
            />
          </svg>
        </div>
      )}
      
      <div
        style={{
          ...styles,
          position: 'relative',
          zIndex: 1,
          textAlign: 'center'
        }}
        role="timer"
        aria-label={label ? `${formatTime(time)} ${label}` : formatTime(time)}
      >
        {formatTime(time)}
      </div>

      {label && (
        <div
          style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-medium)',
            color: 'var(--text-muted)',
            letterSpacing: '1.5px',
            textTransform: 'uppercase',
            marginTop: 'var(--space-1)'
          }}
        >
          {label}
        </div>
      )}

    </div>
  );
};

export default TimerDisplay;