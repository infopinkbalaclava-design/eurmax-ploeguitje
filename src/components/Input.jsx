import React, { useState } from 'react';

const Input = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  success,
  required = false,
  disabled = false,
  helperText,
  leftIcon,
  rightIcon,
  fullWidth = true,
  size = 'md',
  className = '',
  style = {},
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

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

  const getBorderColor = () => {
    if (error) return 'var(--error)';
    if (success) return 'var(--success)';
    if (isFocused) return 'var(--brand)';
    return 'var(--border)';
  };

  const getBackgroundColor = () => {
    if (disabled) return 'var(--bg-muted)';
    return 'var(--bg-secondary)';
  };

  const inputStyles = {
    width: fullWidth ? '100%' : 'auto',
    padding: sizeStyles[size].padding,
    paddingLeft: leftIcon ? '40px' : sizeStyles[size].padding,
    paddingRight: rightIcon ? '40px' : sizeStyles[size].padding,
    border: `1px solid ${getBorderColor()}`,
    borderRadius: 'var(--radius)',
    backgroundColor: getBackgroundColor(),
    color: disabled ? 'var(--text-muted)' : 'var(--text)',
    fontSize: sizeStyles[size].fontSize,
    fontFamily: 'inherit',
    transition: 'all 0.2s ease',
    outline: 'none',
    minHeight: sizeStyles[size].minHeight,
    ...style
  };

  const labelStyles = {
    display: 'block',
    color: error ? 'var(--error)' : 'var(--text-secondary)',
    fontSize: 'var(--font-size-sm)',
    fontWeight: 'var(--font-weight-medium)',
    marginBottom: 'var(--spacing-xs)',
    transition: 'color 0.2s ease'
  };

  const helperStyles = {
    fontSize: 'var(--font-size-xs)',
    color: error ? 'var(--error)' : success ? 'var(--success)' : 'var(--text-muted)',
    marginTop: 'var(--spacing-xs)',
    minHeight: '16px'
  };

  const iconStyles = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    color: error ? 'var(--error)' : success ? 'var(--success)' : isFocused ? 'var(--brand)' : 'var(--text-muted)',
    fontSize: 'var(--font-size-lg)',
    pointerEvents: 'none'
  };

  const handleFocus = (e) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
    props.onBlur?.(e);
  };

  const handleChange = (e) => {
    onChange?.(e);
  };

  return (
    <div className={className} style={{ position: 'relative', width: fullWidth ? '100%' : 'auto' }}>
      {label && (
        <label htmlFor={props.id} style={labelStyles}>
          {label}
          {required && <span style={{ color: 'var(--error)' }}> *</span>}
        </label>
      )}

      <div style={{ position: 'relative' }}>
        {leftIcon && (
          <div style={{ ...iconStyles, left: 'var(--spacing-sm)' }}>
            {leftIcon}
          </div>
        )}

        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          required={required}
          style={inputStyles}
          {...props}
        />

        {rightIcon && (
          <div style={{ ...iconStyles, right: 'var(--spacing-sm)' }}>
            {rightIcon}
          </div>
        )}
      </div>

      {(helperText || error || success) && (
        <div style={helperStyles}>
          {error || success || helperText}
        </div>
      )}
    </div>
  );
};

export default Input;
