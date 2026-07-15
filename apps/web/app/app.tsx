import {
  Outlet,
} from 'react-router';
import { BaseLayout } from '@/layouts/base-layout';
import { Resilience } from '@/components/resilience';
import { compose } from '@mflow/react-store';

function AppComponent() {
  return (
    <>
      <Resilience />
      <BaseLayout className="h-screen overflow-hidden">
        <Outlet />
      </BaseLayout></>
  )
}

export const App = compose()(AppComponent)
