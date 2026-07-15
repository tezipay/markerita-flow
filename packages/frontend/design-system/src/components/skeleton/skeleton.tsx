import { type ComponentProps } from 'react';
import { cn } from '@mflow/utils/cn';

export interface SkeletonProps extends ComponentProps<'div'> {}

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-md bg-muted', className)}
      {...props}
    />
  );
}
