export type DynamicFieldValue = string | number | boolean | null | undefined;

export type DynamicFieldOption = { label: string; value: string; disabled?: boolean; group?: string }

export type DynamicFieldType = 'text'
  | 'email'
  | 'password'
  | 'select'
  | 'multi-select'
  | 'number'
  | 'info'
  | 'checkbox'
  | 'toggle'

/**
 * Do not create additional field types
 * Every dynamic field will inherit only this
 */
export type DynamicFieldProps<TName extends string, TValue extends DynamicFieldValue> = {
  name: TName;
  defaultValue?: TValue;
  value?: TValue;
  onChange?: (value: TValue) => void;
  onBlur?: () => void;
  shouldDisplay?: (values: { [key: string]: unknown }) => boolean;
  errors?: Array<{ message?: string } | undefined>;
  isInvalid?: boolean;
  properties: {
    // Properties that can be stored and retrived from db
    label?: string;
    type: DynamicFieldType;
    required?: boolean;
    showRequiredAsterisk?: boolean;
    helperText?: string;
    emptyText?: string;
    placeholder?: string;
    options?: DynamicFieldOption[];
    autocomplete?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    tooltip?: string;
  };
}
