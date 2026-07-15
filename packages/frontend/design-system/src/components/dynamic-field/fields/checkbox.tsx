import { useId } from 'react';
import { Checkbox } from '../../checkbox';
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '../../field';
import type { DynamicFieldProps, DynamicFieldValue } from '../types';
import { useControlled } from '@base-ui/utils/useControlled';

const transform = {
  input: <TValue extends DynamicFieldValue>(value: TValue): boolean => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return Boolean(value);
  },
  output: <TValue extends DynamicFieldValue>(value: TValue): TValue => value,
};

export function DynamicFieldCheckbox<TName extends string, TValue extends DynamicFieldValue>({
  properties,
  defaultValue: defaultValueProp,
  name,
  errors,
  onBlur,
  onChange,
  value: valueProp,
  isInvalid,
}: DynamicFieldProps<TName, TValue>) {
  const id = useId();
  const helperTextId = `${id}-description`;

  const [value, setValue] = useControlled<TValue>({
    controlled: valueProp,
    default: defaultValueProp,
    name: 'DynamicFieldSelect',
    state: 'value',
  });
  const transformedValue = transform.input<TValue>(value);

  return (
    <Field orientation="horizontal" data-invalid={isInvalid}>
      <Checkbox
        id={id}
        name={name}
        disabled={properties.disabled}
        checked={transformedValue}
        data-invalid={isInvalid}
        aria-describedby={properties.helperText || isInvalid ? helperTextId : undefined}
        onCheckedChange={(c) => {
          const output = transform.output<TValue>(c as TValue);
          setValue(output);
          if (typeof onChange === 'function') {
            onChange(output);
          }
        }}
        onBlur={onBlur}
        required={properties.required}
      />
      {properties.label || properties.helperText || isInvalid ? (
        <FieldContent>
          {properties.label ? (
            <FieldLabel
              asterisk={properties.required && properties.showRequiredAsterisk}
              htmlFor={id}
            >
              {properties.label}
            </FieldLabel>
          ) : null}
          {properties.helperText ? (
            <FieldDescription id={helperTextId}>{properties.helperText}</FieldDescription>
          ) : null}
          {isInvalid ? <FieldError errors={errors} /> : null}
        </FieldContent>
      ) : null}
    </Field>
  );
}
