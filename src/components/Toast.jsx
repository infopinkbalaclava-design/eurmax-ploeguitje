import React, { useState, useEffect } from 'react';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Allow fade out animation
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getToastStyles = () => {
    const baseStyles = {
      position: 'fixed',
      top: 'var(--spacing-xl)',
      right: 'var(--spacing-xl)',
      padding: 'var(--spacing-md) var(--spacing-lg)',
      borderRadius: 'var(--radius)',
      boxShadow: 'var(--shadow-lg)',
      zIndex: 1000,
      maxWidth: '400px',
      fontSize: 'var(--font-size-sm)',
      fontWeight: 500,
      transition: 'all 0.3s ease',
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(-20px)',
    };

    switch (type) {
      case 'success':
        return {
          ...baseStyles,
          background: 'var(--success)',
          color: 'white',
          border: '1px solid var(--success)',
        };
      case 'error':
        return {
          ...baseStyles,
          background: 'var(--error)',
          color: 'white',
          border: '1px solid var(--error)',
        };
      case 'warning':
        return {
          ...baseStyles,
          background: '#f59e0b',
          color: 'white',
          border: '1px solid #f59e0b',
        };
      default:
        return {
          ...baseStyles,
          background: 'var(--info)',
          color: 'white',
          border: '1px solid var(--info)',
        };
    }
  };

  return (
    <div style={getToastStyles()} role="alert" aria-live="assertive">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-md)' }}>
        <span>{message}</span>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            fontSize: 'var(--font-size-lg)',
            padding: 0,
            opacity: 0.8,
          }}
          aria-label="Sluit melding"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default Toast;
