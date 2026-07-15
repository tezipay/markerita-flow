import { isNil, uniq, groupBy } from 'es-toolkit';
import { castArray } from 'es-toolkit/compat';
import { Fragment, useId, useMemo } from 'react';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  useComboboxAnchor,
} from '../../combobox';
import type { DynamicFieldProps, DynamicFieldValue, DynamicFieldOption } from '../types';
import { Field, FieldDescription, FieldError, FieldLabel } from '../../field';
import { useControlled } from '@base-ui/utils/useControlled';

const collator = new Intl.Collator(undefined, {
  sensitivity: 'base',
});

const normalize = (value: unknown) => (isNil(value) ? '' : String(value));

export const sortByKey =
  <T, K extends keyof T>(key: K) =>
  (a: T, b: T) =>
    collator.compare(normalize(a[key]), normalize(b[key]));

export const sortGroups = (
  [a]: [string | null | undefined, unknown],
  [b]: [string | null | undefined, unknown],
) => collator.compare(normalize(a), normalize(b));

const transform = {
  input<TValue extends DynamicFieldValue>(
    value: TValue,
    multiple: boolean,
    options: DynamicFieldOption[],
  ) {
    const optionMap = new Map(options.map((option) => [option.value, option]));

    if (multiple) {
      if (isNil(value) || value === '') {
        return [];
      }

      return uniq(
        String(value)
          .split(',')
          .map((v) => v.trim()),
      )
        .map((v) => optionMap.get(v))
        .filter((option): option is DynamicFieldOption => option !== undefined);
    }

    return isNil(value) || value === '' ? null : (optionMap.get(String(value)) ?? null);
  },

  output<TValue extends DynamicFieldValue>(value: unknown): TValue {
    return uniq(
      castArray(value)
        .map((item) =>
          typeof item === 'object' &&
          item !== null &&
          'value' in item &&
          typeof item.value === 'string'
            ? item.value
            : undefined,
        )
        .filter(Boolean),
    ).join(',') as TValue;
  },
};

export function DynamicFieldSelect<TName extends string, TValue extends DynamicFieldValue>({
  properties,
  defaultValue: defaultValueProp,
  errors,
  isInvalid,
  name,
  onBlur,
  onChange,
  value: valueProp,
}: DynamicFieldProps<TName, TValue>) {
  const anchor = useComboboxAnchor();
  const id = useId();
  const helperTextId = `${id}-description`;

  const [value, setValue] = useControlled<TValue>({
    controlled: valueProp,
    default: defaultValueProp,
    name: 'DynamicFieldSelect',
    state: 'value',
  });

  const multiple = properties.type === 'multi-select';
  const options = useMemo(
    () => castArray(properties.options).filter(Boolean),
    [properties.options],
  );
  const selectedValue = useMemo(
    () => transform.input(value, multiple, options),
    [value, multiple, options],
  );

  const groupOptions = useMemo(() => {
    return Object.entries(groupBy(options, ({ group }) => group ?? ''))
      .sort(sortGroups)
      .map(([group, items]) => ({
        items: items.toSorted(sortByKey('value')).map((item) => ({
          disabled: item.disabled,
          label: item.label,
          value: item.value,
        })),
        value: group,
      }));
  }, [options]);

  return (
    <Field>
      {properties.label ? (
        <FieldLabel htmlFor={id} asterisk={properties.required && properties.showRequiredAsterisk}>
          {properties.label}
        </FieldLabel>
      ) : null}
      <Combobox
        name={name}
        items={groupOptions}
        multiple={multiple}
        value={selectedValue}
        autoHighlight
        disabled={properties.disabled}
        required={properties.required}
        onValueChange={(nextValue) => {
          const output = transform.output<TValue>(nextValue);
          setValue(output);
          if (typeof onChange === 'function') {
            onChange(output);
          }
        }}
        isItemEqualToValue={(option, itemValue) => {
          return (option as DynamicFieldOption).value === (itemValue as DynamicFieldOption)?.value;
        }}
      >
        {multiple ? (
          <ComboboxChips className="max-w-[calc(100%-16px)] min-w-0" ref={anchor}>
            <ComboboxValue>
              {(values: DynamicFieldOption[]) => (
                <Fragment>
                  {values.map((itemValue) => (
                    <ComboboxChip key={itemValue.value}>{itemValue.label}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    placeholder={properties.placeholder}
                    aria-invalid={isInvalid}
                    aria-describedby={properties.helperText ? helperTextId : undefined}
                    onBlur={onBlur}
                  />
                </Fragment>
              )}
            </ComboboxValue>
          </ComboboxChips>
        ) : (
          <ComboboxInput
            placeholder={properties.placeholder}
            aria-invalid={isInvalid}
            aria-describedby={properties.helperText ? helperTextId : undefined}
            onBlur={onBlur}
          />
        )}
        <ComboboxContent anchor={multiple ? anchor : null}>
          {properties.emptyText ? <ComboboxEmpty>{properties.emptyText}</ComboboxEmpty> : null}
          <ComboboxList>
            {(group: (typeof groupOptions)[number], index: number) => {
              if (!group) {
                return null;
              }
              const renderItem = (item: DynamicFieldOption) => (
                <ComboboxItem key={item.value} value={item} disabled={item.disabled}>
                  {item.label}
                </ComboboxItem>
              );

              if (!group.value) {
                return group.items.map((item) => renderItem(item));
              }
              return (
                <ComboboxGroup key={group.value} items={group.items}>
                  <ComboboxLabel>{group.value}</ComboboxLabel>
                  <ComboboxCollection>{(item) => renderItem(item)}</ComboboxCollection>
                  {index < group.items.length - 1 ? <ComboboxSeparator /> : null}
                </ComboboxGroup>
              );
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {properties.helperText ? (
        <FieldDescription id={helperTextId}>{properties.helperText}</FieldDescription>
      ) : null}
      {isInvalid ? <FieldError errors={errors} /> : null}
    </Field>
  );
}
