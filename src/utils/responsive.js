// Utility functions for responsive design and common UI operations

/**
 * Clamp utility for responsive values
 * @param {number} min - Minimum value
 * @param {number} val - Preferred value
 * @param {number} max - Maximum value
 * @returns {string} - CSS clamp() function
 */
export const clamp = (min, val, max) => `clamp(${min}rem, ${val}vw, ${max}rem)`;

/**
 * Responsive spacing based on screen size
 * @param {string} size - Size variant (xs, sm, md, lg, xl, 2xl, 3xl, 4xl)
 * @returns {string} - CSS custom property
 */
export const spacing = (size) => `var(--spacing-${size})`;

/**
 * Responsive text sizing
 * @param {string} size - Size variant
 * @returns {object} - Responsive styles object
 */
export const responsiveText = (size) => {
  const sizes = {
    xs: { fontSize: clamp(0.75, 2, 0.875), lineHeight: 1.4 },
    sm: { fontSize: clamp(0.875, 2.5, 1), lineHeight: 1.5 },
    md: { fontSize: clamp(1, 3, 1.125), lineHeight: 1.5 },
    lg: { fontSize: clamp(1.125, 3.5, 1.25), lineHeight: 1.6 },
    xl: { fontSize: clamp(1.25, 4, 1.5), lineHeight: 1.6 },
    '2xl': { fontSize: clamp(1.5, 5, 1.875), lineHeight: 1.2 },
    '3xl': { fontSize: clamp(1.875, 6, 2.25), lineHeight: 1.2 },
    '4xl': { fontSize: clamp(2.25, 7, 3), lineHeight: 1.1 }
  };
  
  return sizes[size] || sizes.md;
};

/**
 * Breakpoint utility for responsive design
 */
export const breakpoints = {
  xs: '36em',   // 576px
  sm: '48em',   // 768px
  md: '62em',   // 992px
  lg: '75em',   // 1200px
  xl: '88em'    // 1408px
};

/**
 * Generate responsive grid columns
 * @param {object} cols - Columns per breakpoint { base: 1, sm: 2, md: 3, lg: 4 }
 * @returns {object} - Mantine-compatible columns object
 */
export const responsiveCols = (cols) => {
  return {
    base: cols.base || 1,
    xs: cols.xs || cols.base || 1,
    sm: cols.sm || cols.xs || cols.base || 1,
    md: cols.md || cols.sm || cols.xs || cols.base || 1,
    lg: cols.lg || cols.md || cols.sm || cols.xs || cols.base || 1,
    xl: cols.xl || cols.lg || cols.md || cols.sm || cols.xs || cols.base || 1
  };
};

/**
 * Theme color utilities
 */
export const colors = {
  brand: {
    50: 'var(--brand-50)',
    100: 'var(--brand-100)',
    200: 'var(--brand-200)',
    300: 'var(--brand-300)',
    400: 'var(--brand-400)',
    500: 'var(--brand-500)',
    600: 'var(--brand-600)',
    700: 'var(--brand-700)',
    800: 'var(--brand-800)',
    900: 'var(--brand-900)'
  },
  text: {
    primary: 'var(--text)',
    secondary: 'var(--text-secondary)',
    muted: 'var(--text-muted)'
  },
  background: {
    primary: 'var(--bg)',
    secondary: 'var(--bg-secondary)',
    muted: 'var(--bg-muted)'
  },
  border: {
    default: 'var(--border)',
    light: 'var(--border-light)'
  },
  feedback: {
    success: 'var(--success)',
    warning: 'var(--warning)',
    error: 'var(--error)',
    info: 'var(--info)'
  }
};

/**
 * Common shadow utilities
 */
export const shadows = {
  sm: '0 1px 3px rgba(0,130,110,0.08)',
  md: '0 4px 16px rgba(0,130,110,0.12)',
  lg: '0 8px 32px rgba(0,130,110,0.16)',
  xl: '0 16px 64px rgba(0,130,110,0.20)'
};

/**
 * Animation utilities
 */
export const animations = {
  fadeIn: {
    '@keyframes fadeIn': {
      '0%': { opacity: 0, transform: 'translateY(20px)' },
      '100%': { opacity: 1, transform: 'translateY(0)' }
    },
    animation: 'fadeIn 0.3s ease-out'
  },
  slideUp: {
    '@keyframes slideUp': {
      '0%': { transform: 'translateY(100%)' },
      '100%': { transform: 'translateY(0)' }
    },
    animation: 'slideUp 0.3s ease-out'
  },
  pulse: {
    '@keyframes pulse': {
      '0%, 100%': { transform: 'scale(1)' },
      '50%': { transform: 'scale(1.05)' }
    },
    animation: 'pulse 2s ease-in-out infinite'
  }
};

/**
 * Generate glassmorphism effect
 * @param {number} opacity - Background opacity (0-1)
 * @param {number} blur - Backdrop blur amount in px
 * @returns {object} - Glassmorphism styles
 */
export const glassmorphism = (opacity = 0.1, blur = 10) => ({
  background: `rgba(255, 255, 255, ${opacity})`,
  backdropFilter: `blur(${blur}px)`,
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 8px 32px rgba(0,130,110,0.1)'
});

/**
 * Generate gradient background
 * @param {string} direction - Gradient direction (e.g., '135deg')
 * @param {Array} colors - Array of color stops
 * @returns {string} - CSS gradient
 */
export const gradient = (direction = '135deg', colors = ['var(--brand-400)', 'var(--brand-600)']) => 
  `linear-gradient(${direction}, ${colors.join(', ')})`;

/**
 * Accessibility utilities
 */
export const a11y = {
  visuallyHidden: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0
  },
  focusVisible: {
    '&:focus-visible': {
      outline: '2px solid var(--brand-500)',
      outlineOffset: '2px'
    }
  }
};