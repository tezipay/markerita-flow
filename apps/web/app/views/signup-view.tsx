import { Logo } from '@/components/logo';
import { signupDto } from '@mflow/dto';
import { DynamicForm, type DynamicFormInput } from '@mflow/design-system';
import { useMemo } from 'react';
import { useIntl } from 'react-intl';

const schema = signupDto;

export function SignupView() {
  const intl = useIntl();

  const inputs = useMemo<Array<DynamicFormInput<typeof schema>>>(() => {
    return [
      {
        name: 'name',
        defaultValue: '',
        properties: {
          type: 'text',
          autocomplete: 'off',
          required: true,
          showRequiredAsterisk: true,
          label: intl.formatMessage({
            id: 'form.labels.name',
            defaultMessage: 'Name',
          }),
        },
      },
      {
        name: 'password',
        defaultValue: '',
        properties: {
          type: 'password',
          autocomplete: 'new-password',
          required: true,
          showRequiredAsterisk: true,
          label: intl.formatMessage({ defaultMessage: 'Password', id: 'form.labels.password' }),
        },
      },
      {
        name: 'agree',
        defaultValue: false,
        properties: {
          type: 'checkbox',
          label: intl.formatMessage({
            defaultMessage: 'I want to receive security and product updates',
            id: 'form.labels.signupAgree',
          }),
        },
      },
    ] satisfies Array<DynamicFormInput<typeof schema>>;
  }, [intl]);

  return (
    <div className="flex justify-center items-center flex-col pt-8 gap-4">
      <div>
        <Logo />
      </div>
      <DynamicForm
        className="max-w-md w-full text-center"
        inputs={inputs}
        schema={schema}
        buttonText={intl.formatMessage({
          defaultMessage: 'Sign up',
          id: 'form.actions.signup',
        })}
        title={intl.formatMessage({
          id: 'form.titles.signup',
          defaultMessage: 'Setup your account',
        })}
      />
    </div>
  );
}
