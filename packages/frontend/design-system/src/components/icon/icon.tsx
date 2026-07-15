import { cn } from '@mflow/utils/cn';
import { merge } from '@mflow/utils/object';
import { type CSSProperties, type FC, type ReactNode, type SVGProps, Suspense } from 'react';
import { type IconName, resolveIconComponent } from './icons';

function FallbackIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    />
  );
}

export interface IconProps {
  icon?: IconName;
  spin?: boolean;
  strokeWidth?: number | undefined;
  className?: string;
  loadingFallback?: ReactNode;
  style?: CSSProperties;
}

export const Icon: FC<IconProps> = (props) => {
  const {
    icon: iconName,
    spin,
    className,
    strokeWidth,
    style = {},
    loadingFallback = null,
  } = props;

  const ResolvedIconComponent = resolveIconComponent(iconName);
  const RenderIconComponent = ResolvedIconComponent ?? FallbackIcon;

  const iconProps = {
    'aria-hidden': true,
    className: cn(
      'w-4',
      {
        '[&_rect,&_path]:stroke-(--icon-stroke-width)': strokeWidth,
        'animate-spin': spin,
      },
      className,
    ),
    focusable: 'false',
    role: 'img',
    style: merge(
      (strokeWidth
        ? {
            '--icon-stroke-width': strokeWidth,
          }
        : {}) as CSSProperties,
      style,
    ),
  } as const;

  return (
    <Suspense fallback={loadingFallback}>
      <RenderIconComponent {...iconProps} />
    </Suspense>
  );
};
