import React from 'react';

/**
 * ProgressBar - Atomic component for displaying progress
 * Based on COMPONENT_SPECS.md - Molecules - Progress Bar
 * 
 * @param {number} value - Progress value (0-100)
 * @param {'linear'|'circular'|'segmented'} variant - Bar style
 * @param {'sm'|'md'|'lg'} size - Bar thickness (8px|12px|16px)
 * @param {'primary'|'success'|'warning'|'error'} color - Progress color
 * @param {boolean} animated - Whether to animate progress changes
 * @param {boolean} showLabel - Whether to show percentage label
 * @param {number} segments - Number of segments (for segmented variant)
 * @param {string} className - Additional CSS classes
 */
const ProgressBar = ({ 
  value = 0, 
  variant = 'linear',
  size = 'md',
  color = 'primary',
  animated = true,
  showLabel = false,
  segments = 0,
  className = ''
}) => {
  // Clamp value between 0 and 100
  const clampedValue = Math.max(0, Math.min(100, value));

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { height: '8px', fontSize: 'var(--text-xs)' };
      case 'lg':
        return { height: '16px', fontSize: 'var(--text-sm)' };
      default:
        return { height: '12px', fontSize: 'var(--text-sm)' };
    }
  };

  const getColorStyles = () => {
    const colorMap = {
      primary: {
        background: 'var(--primary-500)',
        glow: 'var(--glow-primary)'
      },
      success: {
        background: 'var(--success)',
        glow: 'var(--glow-rest)'
      },
      warning: {
        background: 'var(--warning)',
        glow: 'var(--glow-ready)'
      },
      error: {
        background: 'var(--error)',
        glow: 'var(--glow-work)'
      }
    };
    return colorMap[color] || colorMap.primary;
  };

  const sizeStyles = getSizeStyles();
  const colorStyles = getColorStyles();

  if (variant === 'circular') {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

    return (
      <div className={`progress-circular ${className}`}>
        <svg 
          width="100" 
          height="100" 
          style={{ transform: 'rotate(-90deg)' }}
        >
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="var(--dark-600)"
            strokeWidth={sizeStyles.height}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke={colorStyles.background}
            strokeWidth={sizeStyles.height}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transition: animated ? 'stroke-dashoffset var(--transition-slow)' : 'none',
              filter: `drop-shadow(${colorStyles.glow})`
            }}
          />
        </svg>
        {showLabel && (
          <div 
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: sizeStyles.fontSize,
              color: 'var(--text-primary)',
              fontWeight: 'var(--font-bold)',
              fontFamily: 'var(--font-mono)'
            }}
          >
            {Math.round(clampedValue)}%
          </div>
        )}
      </div>
    );
  }

  if (variant === 'segmented' && segments > 0) {
    const segmentWidth = 100 / segments;
    const completedSegments = Math.floor((clampedValue / 100) * segments);
    const partialSegment = ((clampedValue / 100) * segments) % 1;

    return (
      <div className={`progress-segmented ${className}`}>
        <div
          style={{
            display: 'flex',
            width: '100%',
            height: sizeStyles.height,
            gap: '2px',
            alignItems: 'center'
          }}
        >
          {Array.from({ length: segments }, (_, index) => {
            let segmentFill = 0;
            if (index < completedSegments) {
              segmentFill = 100;
            } else if (index === completedSegments) {
              segmentFill = partialSegment * 100;
            }

            return (
              <div
                key={index}
                style={{
                  flex: 1,
                  height: '100%',
                  background: 'var(--dark-600)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    width: `${segmentFill}%`,
                    height: '100%',
                    background: colorStyles.background,
                    borderRadius: 'var(--radius-sm)',
                    transition: animated ? 'width var(--transition-base)' : 'none',
                    boxShadow: segmentFill > 0 ? colorStyles.glow : 'none'
                  }}
                />
              </div>
            );
          })}
        </div>
        {showLabel && (
          <span 
            style={{
              fontSize: sizeStyles.fontSize,
              color: 'var(--text-secondary)',
              marginTop: 'var(--space-2)',
              fontFamily: 'var(--font-mono)',
              display: 'block',
              textAlign: 'center'
            }}
          >
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
    );
  }

  // Default linear variant
  return (
    <div className={`progress-linear ${className}`}>
      <div
        style={{
          width: '100%',
          height: sizeStyles.height,
          background: 'var(--dark-600)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div
          style={{
            width: `${clampedValue}%`,
            height: '100%',
            background: colorStyles.background,
            borderRadius: 'var(--radius-full)',
            transition: animated ? 'width var(--transition-base)' : 'none',
            boxShadow: clampedValue > 0 ? colorStyles.glow : 'none'
          }}
        />
      </div>
      {showLabel && (
        <span 
          style={{
            fontSize: sizeStyles.fontSize,
            color: 'var(--text-secondary)',
            marginTop: 'var(--space-1)',
            fontFamily: 'var(--font-mono)',
            display: 'block',
            textAlign: 'center'
          }}
        >
          {Math.round(clampedValue)}%
        </span>
      )}
    </div>
  );
};

export default ProgressBar;