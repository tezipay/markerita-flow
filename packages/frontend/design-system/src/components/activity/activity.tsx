import { type ComponentProps, Activity as ReactActivity } from 'react';

export interface ActivityProps extends Omit<ComponentProps<typeof ReactActivity>, 'mode'> {
  hidden?: boolean;
}

export function Activity({ hidden, ...props }: ActivityProps) {
  return <ReactActivity {...props} mode={hidden ? 'hidden' : 'visible'} />;
}
