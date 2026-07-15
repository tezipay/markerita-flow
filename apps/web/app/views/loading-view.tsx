import { forwardRef, type ComponentProps } from 'react';
import { Spinner } from '@mflow/design-system';
import { cn } from '@/lib/utils';
import { env } from '@/lib/env';

type LoadingViewProps = ComponentProps<'div'>;

export const LoadingView = forwardRef<HTMLDivElement, LoadingViewProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        data-test-id="node-view-loader"
        ref={ref}
        {...props}
        className={cn(
          'absolute top-0 left-0 size-full flex items-center justify-center bg-background',
          className,
        )}
      >
        <div className="mx-auto **:text-primary **:min-h-10 **:min-w-10">
          <Spinner />
        </div>
      </div>
    );
  },
);

if (env.isDevelopment) {
  LoadingView.displayName = 'LoadingView';
}
