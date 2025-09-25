import React from 'react';
import { cn } from '../../utils/cn'; // Assuming you have a cn utility, or use classnames

export default function Container({ children, className, size = 'lg', ...props }) {
  const sizeClasses = {
    sm: 'max-w-[var(--container-sm)]',
    md: 'max-w-[var(--container-md)]',
    lg: 'max-w-[var(--container-lg)]',
    xl: 'max-w-[var(--container-xl)]',
    '2xl': 'max-w-[var(--container-2xl)]',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn(
        'mx-auto px-[var(--space-4)] sm:px-[var(--space-6)] md:px-[var(--space-8)] lg:px-[var(--space-10)] xl:px-[var(--space-12)]',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
