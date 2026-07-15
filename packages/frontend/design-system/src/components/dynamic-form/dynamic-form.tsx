import type { z } from 'zod';
import { useForm } from '@tanstack/react-form';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../card';
import { DynamicField, type DynamicFieldProps, type DynamicFieldValue } from '../dynamic-field';
import { Field } from '../field';
import { Spinner } from '../spinner';
import { cn } from '@mflow/utils/cn';
import { useMemo } from 'react';

type DynamicFormShape<TSchema extends z.ZodTypeAny> =
  TSchema extends z.ZodObject<infer TShape> ? TShape : never;

type DynamicFormFieldName<TSchema extends z.ZodTypeAny> = Extract<
  keyof DynamicFormShape<TSchema>,
  string
>;

export type DynamicFormInput<TSchema extends z.ZodTypeAny> = Omit<
  DynamicFieldProps<DynamicFormFieldName<TSchema>, DynamicFieldValue>,
  'onChange' | 'onBlur' | 'errors'
> & {
  listeners?: Record<DynamicFormFieldName<TSchema>, DynamicFieldValue>;
};

export interface DynamicFormProps<TSchema extends z.ZodTypeAny> {
  title?: string;
  description?: string;
  inputs?: Array<DynamicFormInput<TSchema>>;
  buttonText?: string;
  buttonLoading?: boolean;
  secondaryButtonText?: string;
  schema?: TSchema;
  className?: string;
  onSubmit?: (value: Record<string, DynamicFieldValue>) => Promise<void> | void;
}

export function DynamicForm<TSchema extends z.ZodTypeAny>({
  buttonLoading,
  buttonText = 'Submit',
  inputs = [],
  secondaryButtonText,
  title,
  description,
  schema,
  onSubmit,
  className,
}: DynamicFormProps<TSchema>) {
  const defaultValues = useMemo(
    () => Object.fromEntries(inputs.map((input) => [input.name, input.defaultValue])),
    [inputs],
  );
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      if (typeof onSubmit === 'function') {
        await onSubmit(value);
      }
    },
    validators: {
      onSubmit: ({ value }) => {
        if (!schema) {
          return undefined;
        }

        const result = schema.safeParse(value);

        if (result.success) {
          return undefined;
        }

        return result.error.issues.reduce<Record<string, string>>((errors, issue) => {
          const fieldName = issue.path[0];

          if (typeof fieldName === 'string') {
            errors[fieldName] = issue.message;
          }

          return errors;
        }, {});
      },
    },
  });

  return (
    <Card
      render={<form />}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
      className={cn('[--dynamic-form-spacing:1rem]', className)}
    >
      {title || description ? (
        <CardHeader>
          {title ? <CardTitle className="text-lg">{title}</CardTitle> : null}
          {description ? <CardDescription>{description}</CardDescription> : null}
        </CardHeader>
      ) : null}
      <CardContent className="flex flex-col gap-(--dynamic-form-spacing)">
        {inputs.map((input) => (
          <form.Field
            key={input.name}
            name={input.name}
            listeners={input.listeners}
            children={(field) => {
              const formState = field.form.state.values;
              if (typeof input.shouldDisplay === 'function' && !input.shouldDisplay(formState)) {
                return null;
              }
              const isInvalid = !field.state.meta.isValid && field.state.meta.isTouched;
              return (
                <DynamicField
                  properties={input.properties}
                  name={field.name}
                  value={field.state.value}
                  isInvalid={isInvalid}
                  defaultValue={input.defaultValue}
                  onChange={(value) => field.handleChange(value as never)}
                  onBlur={field.handleBlur}
                  errors={field.state.meta.errors}
                />
              );
            }}
          />
        ))}
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <form.Subscribe
            selector={({ canSubmit, isSubmitting }) => [canSubmit, isSubmitting]}
            children={([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || buttonLoading}
                aria-disabled={!canSubmit || buttonLoading}
                aria-busy={isSubmitting || buttonLoading}
                aria-live="polite"
              >
                {isSubmitting ? <Spinner /> : null}
                {buttonText}
              </Button>
            )}
          />
          {secondaryButtonText ? (
            <Button variant="outline" type="button">
              {secondaryButtonText}
            </Button>
          ) : null}
        </Field>
      </CardFooter>
    </Card>
  );
}
