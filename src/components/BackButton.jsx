import React from 'react';

const BackButton = ({
  onClick,
  label = 'Terug',
  showIcon = true,
  variant = 'default',
  size = 'md',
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
    default: {
      backgroundColor: 'var(--bg-secondary)',
      color: 'var(--brand)',
      border: `1px solid var(--border)`,
      '&:hover': {
        backgroundColor: 'var(--brand-50)',
        borderColor: 'var(--brand-600)'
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
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textDecoration: 'none',
    border: 'none',
    outline: 'none',
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style
  };

  const iconStyles = {
    fontSize: size === 'sm' ? 'var(--font-size-base)' : 'var(--font-size-lg)',
    lineHeight: 1,
    transition: 'transform 0.2s ease'
  };

  const handleClick = (e) => {
    e.preventDefault();
    onClick?.(e);
  };

  return (
    <button
      onClick={handleClick}
      className={className}
      style={baseStyles}
      {...props}
    >
      {showIcon && (
        <span
          style={iconStyles}
          aria-hidden="true"
        >
          ←
        </span>
      )}
      {label}
    </button>
  );
};

export default BackButton;
