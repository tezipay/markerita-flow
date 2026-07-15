import { APP_NAME } from '@/constants/app';
import { SignupView } from '@/views/signup-view';

export function meta() {
  return [{ title: `Setup your account | ${APP_NAME}` }];
}

const Setup = () => {
  return <SignupView />;
};

export default Setup;
