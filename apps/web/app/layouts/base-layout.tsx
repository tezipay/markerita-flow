import { env } from '@/lib/env';
import { cn } from '@/lib/utils';
import { Activity } from '@mflow/design-system';
import { type ComponentProps, forwardRef } from 'react';

type BaseLayoutProps = ComponentProps<'div'> & {
  banners?: React.ReactNode;
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  overlays?: React.ReactNode;
};

export const BaseLayout = forwardRef<HTMLDivElement, BaseLayoutProps>(
  ({ className, banners, header, sidebar, aside, footer, overlays, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        {...props}
        className={cn(
          "relative grid size-full grid-cols-[auto_1fr_auto] grid-rows-[auto_auto_1fr] [grid-area:layout] [grid-template-areas:'banners_banners_banners''sidebar_header_aside''sidebar_content_aside']",
          className,
        )}
      >
        <Activity hidden={!banners}>
          <div id="banners" className="[gria-area:banners] min-w-0 min-h-0">
            {banners}
          </div>
        </Activity>

        <Activity hidden={!header}>
          <header id="header" className="[grid-area:header] min-w-0 min-h-0">
            {header}
          </header>
        </Activity>

        <Activity hidden={!sidebar}>
          <aside id="sidebar" className="[grid-area:sidebar]">
            {sidebar}
          </aside>
        </Activity>

        <main
          id="content"
          className="flex flex-col items-center overflow-auto [grid-area:content] isolate"
        >
          <div className="flex [grid-area:content] relative overflow-auto size-full justify-center [&_main]:size-full">
            {children}
          </div>
          <Activity hidden={!footer}>
            <div className="h-auto z-10 w-full hidden has-[>*]:block">{footer}</div>
          </Activity>
        </main>

        <Activity hidden={!aside}>
          <aside id="aside" className="[grid-area:aside] min-w-0 min-h-0 relative overflow-hidden">
            {aside}
          </aside>
        </Activity>
        {overlays}
      </div>
    );
  },
);

if (env.isDevelopment) {
  BaseLayout.displayName = 'BaseLayout';
}
