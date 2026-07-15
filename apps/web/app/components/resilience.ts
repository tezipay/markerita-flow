import { registerViteResilienceRuntime } from 'resilience-runtime/vite';
import { reload } from 'resilience-runtime';
import { useEffect, type FC } from 'react';
import { env } from '@/lib/env';

export const Resilience: FC = () => {
  useEffect(() => {
    const cleanup = registerViteResilienceRuntime({
      action: reload,
    })
    return cleanup
  }, [])
  return null;
}


if (env.isDevelopment) {
  Resilience.displayName = 'Resilience'
}
