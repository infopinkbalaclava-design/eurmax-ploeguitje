# Euramax App - Responsive Design System

## Overview

This document outlines the responsive design system implemented for the Euramax app, ensuring optimal user experience across all device sizes, with particular focus on desktop layouts (≥1024px).

## Design System

### Breakpoints
- **sm**: 480px (Mobile)
- **md**: 768px (Tablet)
- **lg**: 1024px (Desktop)
- **xl**: 1280px (Large Desktop)
- **2xl**: 1536px (Extra Large Desktop)

### Container System
- Fluid containers with responsive padding
- Max-width constraints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
- Centered layout with responsive gutters

### Spacing Scale
- Base unit: 4px
- Scale: 4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px
- Applied via Tailwind classes and CSS custom properties

### Typography
- Fluid typography using `clamp()` for optimal readability
- Line lengths maintained between 45-85 characters
- Responsive font sizes that scale with viewport

## Layout Primitives

### Container Component
```jsx
import Container from './components/layout/Container';

<Container size="xl">
  {/* Content */}
</Container>
```

### Grid Component
The `Grid` component is a responsive layout primitive that supports dynamic column spans and gaps. It is designed to work seamlessly with the design tokens.

#### Usage Example
```jsx
import Grid from './components/layout/Grid';

<Grid cols={12} gap="md">
  <div className="col-span-12 md:col-span-6 lg:col-span-4">
    {/* Grid item */}
  </div>
  <div className="col-span-12 md:col-span-6 lg:col-span-4">
    {/* Grid item */}
  </div>
  <div className="col-span-12 md:col-span-6 lg:col-span-4">
    {/* Grid item */}
  </div>
</Grid>
```

#### Props
- `cols`: Number of columns (default: `1`).
- `gap`: Gap size between grid items (default: `md`).
- `className`: Additional classes for customization.

#### Features
- Responsive column spans using Tailwind's `col-span-*` utilities.
- Gaps aligned with the design tokens (`sm`, `md`, `lg`, `xl`).
- Fully customizable via `className` prop.

### Stack Component
```jsx
import Stack from './components/layout/Stack';

<Stack direction="vertical" gap="lg" align="center">
  {/* Stacked items */}
</Stack>
```

## Component Refactors

### Header Component
- Responsive padding and spacing
- Adaptive icon sizes
- Flexible button layouts
- Improved touch targets for desktop

### Dashboard Component
- 12-column grid system for team members
- Responsive card layouts
- Fluid typography
- Better spacing on larger screens

### Profile Edit Form
- 2-column layout on desktop (≥1024px)
- Single column on mobile/tablet
- Improved form field sizing
- Better button placement

## Testing

### Playwright Tests
Run responsive tests:
```bash
npm run test:responsive
```

Test categories:
- Layout integrity across viewports (375px to 1920px)
- Component responsiveness
- Accessibility compliance
- Touch target sizes

### Lighthouse Audits
Run desktop performance audit:
```bash
npm run audit:desktop
```

Metrics tracked:
- Cumulative Layout Shift (CLS) ≤ 0.1
- Best Practices ≥ 90
- Accessibility ≥ 90
- Performance scores

## Development Workflow

1. **Design**: Use Figma/Zeplin with responsive breakpoints
2. **Develop**: Implement with Tailwind classes and layout primitives
3. **Test**: Run responsive tests and visual regression checks
4. **Audit**: Check Lighthouse scores for desktop performance
5. **Deploy**: Monitor real user metrics and viewport usage

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Considerations

- CSS containment for layout isolation
- Responsive images with proper sizing
- Avoid layout thrashing with transform-based animations
- Content-visibility for off-screen content

## Accessibility

- Focus management for keyboard navigation
- Touch targets meet WCAG guidelines (44px minimum)
- Color contrast ratios maintained
- Semantic HTML structure preserved

## Future Enhancements

- Container queries for component-level responsiveness
- CSS Grid Level 2 features
- Advanced responsive typography with `text-wrap: balance`
- Performance monitoring for Core Web Vitals
