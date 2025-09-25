import React from 'react';

const Breadcrumb = ({ items, separator = '>', className = '', style = {} }) => {
  const baseStyles = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm)',
    fontSize: 'var(--font-size-sm)',
    color: 'var(--text-secondary)',
    ...style
  };

  const linkStyles = {
    color: 'var(--brand)',
    textDecoration: 'none',
    transition: 'color 0.2s ease',
    '&:hover': {
      color: 'var(--brand-600)',
      textDecoration: 'underline'
    }
  };

  const separatorStyles = {
    color: 'var(--text-muted)',
    fontWeight: 'var(--font-weight-bold)'
  };

  return (
    <nav aria-label="Breadcrumb" className={className} style={baseStyles}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <span style={separatorStyles} aria-hidden="true">
              {separator}
            </span>
          )}
          {item.href ? (
            <a
              href={item.href}
              style={linkStyles}
              onClick={item.onClick}
              aria-current={index === items.length - 1 ? 'page' : undefined}
            >
              {item.label}
            </a>
          ) : (
            <span
              style={{
                color: index === items.length - 1 ? 'var(--text)' : 'var(--text-secondary)',
                fontWeight: index === items.length - 1 ? 'var(--font-weight-semibold)' : 'var(--font-weight-normal)'
              }}
              aria-current={index === items.length - 1 ? 'page' : undefined}
            >
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;
