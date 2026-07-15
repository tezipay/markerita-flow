declare module '*.svg?react' {
  import type { FC, SVGProps } from 'react';
  const src: FC<SVGProps<SVGSVGElement>>;
  export default src;
}
