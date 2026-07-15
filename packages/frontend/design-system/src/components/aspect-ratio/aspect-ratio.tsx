import { type ComponentProps } from 'react';
import { cn } from '@mflow/utils/cn';

export interface AspectRatioProps extends ComponentProps<'div'> {
  ratio: number;
}

export function AspectRatio({ ratio, className, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      style={
        {
          '--ratio': ratio,
        } as React.CSSProperties
      }
      className={cn('relative aspect-(--ratio)', className)}
      {...props}
    />
  );
}
