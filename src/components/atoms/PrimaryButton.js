import React from 'react';

/**
 * PrimaryButton - Atomic component for primary actions
 * Based on COMPONENT_SPECS.md - Atoms - Primary Action Button
 * 
 * @param {string} label - Button text
 * @param {'small'|'medium'|'large'} size - Button size (40px|48px|56px)
 * @param {'primary'|'secondary'|'success'|'warning'|'error'} variant - Button style
 * @param {string} icon - Icon name (optional)
 * @param {'left'|'right'} iconPosition - Icon placement
 * @param {boolean} fullWidth - Whether button takes full width
 * @param {boolean} loading - Whether button shows loading state
 * @param {boolean} disabled - Whether button is disabled
 * @param {Function} onClick - Click handler
 * @param {string} className - Additional CSS classes
 * @param {Object} ...props - Additional props passed to button element
 */
const PrimaryButton = ({ 
  label,
  size = 'medium',
  variant = 'primary',
  icon = '',
  iconPosition = 'left',
  fullWidth = false,
  loading = false,
  disabled = false,
  onClick,
  className = '',
  ...props
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          height: '40px',
          padding: '0 var(--space-4)',
          fontSize: 'var(--text-sm)',
          gap: 'var(--space-2)'
        };
      case 'large':
        return {
          height: '56px',
          padding: '0 var(--space-8)',
          fontSize: 'var(--text-lg)',
          gap: 'var(--space-3)'
        };
      default: // medium
        return {
          height: '48px',
          padding: '0 var(--space-6)',
          fontSize: 'var(--text-base)',
          gap: 'var(--space-2)'
        };
    }
  };

  const getVariantStyles = () => {
    const variants = {
      primary: {
        background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%)',
        color: 'var(--text-primary)',
        border: '1px solid var(--primary-600)',
        boxShadow: 'var(--shadow-md)',
        hover: {
          background: 'linear-gradient(135deg, var(--primary-400) 0%, var(--primary-500) 100%)',
          boxShadow: 'var(--shadow-lg), var(--glow-primary)'
        },
        active: {
          background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)',
          boxShadow: 'var(--shadow-sm)'
        }
      },
      secondary: {
        background: 'var(--dark-800)',
        color: 'var(--text-primary)',
        border: '1px solid var(--dark-600)',
        boxShadow: 'var(--shadow-md)',
        hover: {
          background: 'var(--dark-700)',
          boxShadow: 'var(--shadow-lg)'
        },
        active: {
          background: 'var(--dark-900)',
          boxShadow: 'var(--shadow-sm)'
        }
      },
      success: {
        background: 'linear-gradient(135deg, var(--success) 0%, #16a34a 100%)',
        color: 'var(--text-primary)',
        border: '1px solid #16a34a',
        boxShadow: 'var(--shadow-md)',
        hover: {
          background: 'linear-gradient(135deg, #22c55e 0%, var(--success) 100%)',
          boxShadow: 'var(--shadow-lg), var(--glow-rest)'
        },
        active: {
          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
          boxShadow: 'var(--shadow-sm)'
        }
      },
      warning: {
        background: 'linear-gradient(135deg, var(--warning) 0%, #d97706 100%)',
        color: 'var(--text-primary)',
        border: '1px solid #d97706',
        boxShadow: 'var(--shadow-md)',
        hover: {
          background: 'linear-gradient(135deg, #fbbf24 0%, var(--warning) 100%)',
          boxShadow: 'var(--shadow-lg), var(--glow-ready)'
        },
        active: {
          background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
          boxShadow: 'var(--shadow-sm)'
        }
      },
      error: {
        background: 'linear-gradient(135deg, var(--error) 0%, #dc2626 100%)',
        color: 'var(--text-primary)',
        border: '1px solid #dc2626',
        boxShadow: 'var(--shadow-md)',
        hover: {
          background: 'linear-gradient(135deg, #f87171 0%, var(--error) 100%)',
          boxShadow: 'var(--shadow-lg), var(--glow-work)'
        },
        active: {
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
          boxShadow: 'var(--shadow-sm)'
        }
      }
    };
    return variants[variant] || variants.primary;
  };

  const sizeStyles = getSizeStyles();
  const variantStyles = getVariantStyles();

  const renderIcon = () => {
    if (!icon && !loading) return null;
    
    if (loading) {
      return (
        <div 
          style={{
            width: '16px',
            height: '16px',
            border: '2px solid currentColor',
            borderRadius: '50%',
            borderTopColor: 'transparent',
            animation: 'spin 1s linear infinite'
          }}
        />
      );
    }

    // This would typically use an actual icon library
    // For now, using a simple representation
    return (
      <span 
        style={{
          fontSize: '16px',
          lineHeight: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {icon}
      </span>
    );
  };

  return (
    <>
      <button
        className={`primary-button primary-button--${variant} primary-button--${size} ${fullWidth ? 'primary-button--full' : ''} ${className}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: iconPosition === 'right' ? 'row-reverse' : 'row',
          ...sizeStyles,
          ...variantStyles,
          width: fullWidth ? '100%' : 'auto',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-body)',
          fontWeight: 'var(--font-medium)',
          cursor: disabled || loading ? 'not-allowed' : 'pointer',
          transition: 'all var(--transition-base)',
          opacity: disabled ? 0.5 : 1,
          outline: 'none'
        }}
        onClick={disabled || loading ? undefined : onClick}
        disabled={disabled || loading}
        aria-label={loading ? `${label} (loading)` : label}
        {...props}
      >
        {renderIcon()}
        <span>{label}</span>
      </button>

      <style jsx>{`
        .primary-button:hover:not(:disabled) {
          transform: translateY(-1px);
          background: ${variantStyles.hover.background} !important;
          box-shadow: ${variantStyles.hover.boxShadow} !important;
        }

        .primary-button:active:not(:disabled) {
          transform: translateY(0);
          background: ${variantStyles.active.background} !important;
          box-shadow: ${variantStyles.active.boxShadow} !important;
        }

        .primary-button:focus-visible {
          outline: 2px solid var(--primary-500);
          outline-offset: 2px;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .primary-button {
            transform: none !important;
            transition: none !important;
          }
          
          @keyframes spin {
            from, to {
              transform: rotate(0deg);
            }
          }
        }

        /* Touch targets for mobile */
        .primary-button {
          min-height: 44px;
          min-width: 44px;
        }

        .primary-button--large {
          min-height: 56px;
        }
      `}</style>
    </>
  );
};

export default PrimaryButton;