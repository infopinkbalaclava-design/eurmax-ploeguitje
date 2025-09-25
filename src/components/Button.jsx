import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  onClick,
  type = 'button',
  className = '',
  style = {},
  ...props
}) => {
  const sizeStyles = {
    sm: {
      padding: 'var(--spacing-xs) var(--spacing-sm)',
      fontSize: 'var(--font-size-sm)',
      minHeight: '32px'
    },
    md: {
      padding: 'var(--spacing-sm) var(--spacing-md)',
      fontSize: 'var(--font-size-base)',
      minHeight: '40px'
    },
    lg: {
      padding: 'var(--spacing-md) var(--spacing-lg)',
      fontSize: 'var(--font-size-lg)',
      minHeight: '48px'
    }
  };

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--brand)',
      color: 'white',
      border: `1px solid var(--brand)`,
      '&:hover': {
        backgroundColor: 'var(--brand-600)',
        borderColor: 'var(--brand-700)'
      }
    },
    secondary: {
      backgroundColor: 'var(--bg-secondary)',
      color: 'var(--brand)',
      border: `1px solid var(--border)`,
      '&:hover': {
        backgroundColor: 'var(--brand-50)',
        borderColor: 'var(--brand-600)'
      }
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--brand)',
      border: `1px solid var(--brand)`,
      '&:hover': {
        backgroundColor: 'var(--brand-50)'
      }
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--brand)',
      border: '1px solid transparent',
      '&:hover': {
        backgroundColor: 'var(--brand-50)'
      }
    }
  };

  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--spacing-sm)',
    borderRadius: 'var(--radius)',
    fontWeight: 'var(--font-weight-medium)',
    fontFamily: 'inherit',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    textDecoration: 'none',
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled || loading ? 0.6 : 1,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style
  };

  const handleClick = (e) => {
    if (disabled || loading) return;
    onClick?.(e);
  };

  if (type === 'submit') {
    return (
      <button
        type="submit"
        className={className}
        style={baseStyles}
        disabled={disabled || loading}
        onClick={handleClick}
        {...props}
      >
        {loading && <LoadingSpinner size="sm" color="currentColor" message="" />}
        {children}
      </button>
    );
  }

  return (
    <button
      type={type}
      className={className}
      style={baseStyles}
      disabled={disabled || loading}
      onClick={handleClick}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" color="currentColor" message="" />}
      {children}
    </button>
  );
};

// Simple loading spinner for buttons
const LoadingSpinner = ({ size = 'sm', color = 'currentColor' }) => {
  const sizeMap = {
    sm: '12px',
    md: '16px',
    lg: '20px'
  };

  return (
    <div
      style={{
        width: sizeMap[size],
        height: sizeMap[size],
        border: `1px solid ${color}40`,
        borderTop: `1px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }}
    />
  );
};

export default Button;
