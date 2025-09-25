import React from 'react';
import { cn } from '../../utils/cn';

export default function Grid({
  children,
  cols = 1,
  gap = 'md',
  className,
  ...props
}) {
  const colClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
    12: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6',
  };

  const gapClasses = {
    sm: 'gap-[var(--space-2)] md:gap-[var(--space-3)]',
    md: 'gap-[var(--space-4)] md:gap-[var(--space-6)]',
    lg: 'gap-[var(--space-6)] md:gap-[var(--space-8)]',
    xl: 'gap-[var(--space-8)] md:gap-[var(--space-10)]',
  };

  return (
    <div
      className={cn(
        'grid',
        colClasses[cols] || colClasses[1],
        gapClasses[gap] || gapClasses.md,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
