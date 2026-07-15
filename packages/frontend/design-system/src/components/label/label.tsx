import { cn } from '@mflow/utils/cn';
import { type ComponentProps } from 'react';

export interface LabelProps extends ComponentProps<'label'> {
  asterisk?: boolean;
}

export function Label({ className, children, asterisk, ...props }: LabelProps) {
  return (
    <label
      data-slot="label"
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
      {asterisk ? (
        <span>
          &thinsp;<span className="text-red-500">*</span>
        </span>
      ) : null}
    </label>
  );
}
