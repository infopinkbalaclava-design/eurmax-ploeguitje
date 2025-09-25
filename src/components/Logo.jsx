import React from 'react';

export default function Logo({ style, onClick }) {
  const handleClick = () => {
    if (onClick) onClick();
    else {
      try {
        const url = new URL(window.location.href);
        url.search = '';
        url.pathname = '/';
        window.history.pushState({}, '', url.toString());
      } catch {
        window.location.href = '/';
      }
    }
  };
  return (
    <img
      src="https://cdn.prod.website-files.com/673376d6da99a013596b0cfe/6734650ad0538dcb2f2e8f94_logo-euramax.svg"
      alt="Euramax Logo"
      style={{ width: '60px', paddingBottom: '40px', background: 'none', cursor: 'pointer', ...style }}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
    />
  );
}
