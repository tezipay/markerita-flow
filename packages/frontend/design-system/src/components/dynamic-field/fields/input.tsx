import { EyeOffIcon, InfoIcon } from 'lucide-react';
import { useId, useMemo } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '../../field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '../../input-group';
import type { DynamicFieldProps, DynamicFieldType, DynamicFieldValue } from '../types';
import { useControlled } from '@base-ui/utils/useControlled';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../tooltip';

const transform = {
  input: <TValue extends DynamicFieldValue>(value: TValue, type: DynamicFieldType) => {
    if (typeof value === 'undefined') {
      return undefined;
    }

    switch (type) {
      case 'number': {
        const num = typeof value === 'number' ? value : Number(value);
        return Number.isNaN(num) ? '' : num;
      }

      case 'text':
      case 'info':
      case 'email':
      case 'password':
        return typeof value === 'boolean' || value === null ? '' : String(value);

      default:
        return undefined;
    }
  },
  output: <TValue extends DynamicFieldValue>(value: TValue, type: DynamicFieldType): TValue => {
    switch (type) {
      case 'number': {
        const num = typeof value === 'number' ? value : Number(value);
        return (Number.isNaN(num) ? null : num) as TValue;
      }

      default:
        return value;
    }
  },
};

export function DynamicFieldInput<TName extends string, TValue extends DynamicFieldValue>({
  properties,
  defaultValue: defaultValueProp,
  errors,
  isInvalid,
  name,
  onBlur,
  onChange,
  value: valueProp,
}: DynamicFieldProps<TName, TValue>) {
  const id = useId();
  const helperTextId = `${id}-description`;

  const [value, setValue] = useControlled<TValue>({
    controlled: valueProp,
    default: defaultValueProp,
    name: 'DynamicFieldSelect',
    state: 'value',
  });

  const transformedValue = transform.input<TValue>(value, properties.type);

  const endAdornment = useMemo(() => {
    switch (properties.type) {
      case 'password':
        return <EyeOffIcon />;
      case 'info':
        return properties.tooltip ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <InputGroupButton aria-label="info" title="Info" size="icon-xs">
                  <InfoIcon />
                </InputGroupButton>
              }
            />
            <TooltipContent>{properties.tooltip}</TooltipContent>
          </Tooltip>
        ) : (
          <InfoIcon />
        );
      default:
        return null;
    }
  }, [properties.type, properties.tooltip]);

  return (
    <Field data-invalid={isInvalid}>
      {properties.label ? (
        <FieldLabel asterisk={properties.required && properties.showRequiredAsterisk} htmlFor={id}>
          {properties.label}
        </FieldLabel>
      ) : null}
      <InputGroup>
        <InputGroupInput
          id={id}
          name={name}
          type={properties.type === 'number' ? 'text' : properties.type}
          autoComplete={properties.autocomplete}
          placeholder={properties.placeholder}
          required={properties.required}
          disabled={properties.disabled}
          inputMode={properties.type === 'number' ? 'numeric' : undefined}
          value={transformedValue}
          aria-invalid={isInvalid}
          aria-describedby={properties.helperText ? helperTextId : undefined}
          onBlur={onBlur}
          onValueChange={(newValue) => {
            const output = transform.output<TValue>(newValue as TValue, properties.type);
            setValue(output);
            if (typeof onChange === 'function') {
              onChange(output);
            }
          }}
        />
        {endAdornment ? <InputGroupAddon align="inline-end">{endAdornment}</InputGroupAddon> : null}
      </InputGroup>
      {properties.helperText ? (
        <FieldDescription id={helperTextId}>{properties.helperText}</FieldDescription>
      ) : null}
      {isInvalid ? <FieldError errors={errors} /> : null}
    </Field>
  );
}
