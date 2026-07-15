import { type RouteConfig, index, route } from '@react-router/dev/routes';
import { ROUTES } from './constants/routes';

export default [
  index('routes/home.tsx'),
  route(ROUTES.SETUP, 'routes/setup.tsx')
] satisfies RouteConfig;
