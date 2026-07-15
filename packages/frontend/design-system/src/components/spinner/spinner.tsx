import { Loader2Icon } from 'lucide-react';
import { cn } from '@mflow/utils/cn';

export interface SpinnerProps extends React.ComponentProps<'svg'> {}

export function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn('size-4 animate-spin', className)}
      {...props}
    />
  );
}
