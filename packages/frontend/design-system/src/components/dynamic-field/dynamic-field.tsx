import { DynamicFieldCheckbox } from './fields/checkbox';
import { DynamicFieldSelect } from './fields/select';
import { DynamicFieldToggle } from './fields/toggle';
import type { DynamicFieldProps, DynamicFieldValue } from './types';
import { DynamicFieldInput } from './fields/input';

export const DynamicField = <TName extends string, TValue extends DynamicFieldValue>(
  props: DynamicFieldProps<TName, TValue>,
) => {
  switch (props.properties.type) {
    case 'checkbox':
      return <DynamicFieldCheckbox {...props} />;
    case 'toggle':
      return <DynamicFieldToggle {...props} />;
    case 'select':
    case 'multi-select':
      return <DynamicFieldSelect {...props} />;
    case 'email':
    case 'info':
    case 'number':
    case 'password':
    case 'text':
      return <DynamicFieldInput {...props} />;
    default:
      return null;
  }
};
