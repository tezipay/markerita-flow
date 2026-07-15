import { useEffect, useId, useMemo, useState, type ComponentProps } from 'react';
import { parseDate } from 'chrono-node';
import { format, isValid, type Locale as DateFnsLocale } from 'date-fns';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { type DateRange, type Locale } from 'react-day-picker';
import { useControlled } from '@base-ui/utils/useControlled';
import { cn } from '@mflow/utils/cn';
import { Button } from '../button';
import { Calendar } from '../calendar';
import { Input } from '../input';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '../input-group';
import { Popover, PopoverContent, PopoverTrigger } from '../popover';
import { Field, FieldGroup, FieldLabel } from '../field';

function formatDateValue(date: Date | undefined, dateFnsLocale?: DateFnsLocale, formatStr = 'PPP') {
  if (!date || !isValid(date)) return '';
  return format(date, formatStr, { locale: dateFnsLocale });
}

function formatRangeValue(
  range: DateRange | undefined,
  dateFnsLocale?: DateFnsLocale,
  formatStr = 'LLL dd, y',
) {
  if (!range || !range.from) return '';
  if (!range.to) return format(range.from, formatStr, { locale: dateFnsLocale });
  return `${format(range.from, formatStr, { locale: dateFnsLocale })} - ${format(range.to, formatStr, { locale: dateFnsLocale })}`;
}

interface DatePickerBaseProps {
  /** Caption layout for calendar dropdowns: 'label' (default) or 'dropdown' */
  captionLayout?: 'label' | 'dropdown';
  /** Number of months to display side-by-side */
  numberOfMonths?: number;

  /** Label for the field */
  label?: string;
  /** Field ID */
  id?: string;
  /** HTML input placeholder */
  placeholder?: string;

  /** Text input support (interactive typing) */
  showInput?: boolean;
  /** Natural language parsing using chrono-node */
  parseNaturalLanguage?: boolean;
  /** Format pattern for date formatting, defaults to 'PPP' for single, 'LLL dd, y' for range */
  formatStr?: string;

  /** Display native time input side-by-side */
  showTime?: boolean;
  /** Time input props */
  timeProps?: ComponentProps<typeof Input>;

  /** Directionality 'ltr' or 'rtl' */
  dir?: 'ltr' | 'rtl';
  /** react-day-picker locale */
  locale?: Locale;
  /** date-fns locale */
  dateFnsLocale?: DateFnsLocale;

  /** Helper text or description to show underneath the input */
  helperText?: string;

  /** Custom wrapper className */
  className?: string;
}

interface SingleDatePickerProps extends DatePickerBaseProps {
  mode?: 'single';
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date | undefined) => void;
}

interface DateRangePickerProps extends DatePickerBaseProps {
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
}

interface SingleDatePickerTriggerProps {
  showInput: boolean;
  fieldId: string;
  inputValue: string;
  placeholder?: string;
  parseNaturalLanguage: boolean;
  dir: 'ltr' | 'rtl';
  displayValue: string;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setOpen: (open: boolean) => void;
}

function SingleDatePickerTrigger({
  showInput,
  fieldId,
  inputValue,
  placeholder,
  parseNaturalLanguage,
  dir,
  displayValue,
  handleInputChange,
  setOpen,
}: SingleDatePickerTriggerProps) {
  if (showInput) {
    return (
      <InputGroup>
        <InputGroupInput
          id={fieldId}
          value={inputValue}
          placeholder={
            placeholder || (parseNaturalLanguage ? 'Tomorrow or next week' : 'Select date')
          }
          onChange={handleInputChange}
          dir={dir}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
            }
          }}
        />
        <InputGroupAddon align={dir === 'rtl' ? 'inline-start' : 'inline-end'}>
          <PopoverTrigger
            render={
              <InputGroupButton
                id={`${fieldId}-trigger`}
                variant="ghost"
                size="icon-xs"
                aria-label="Select date"
              >
                <CalendarIcon />
                <span className="sr-only">Select date</span>
              </InputGroupButton>
            }
          />
        </InputGroupAddon>
      </InputGroup>
    );
  }

  return (
    <PopoverTrigger
      render={
        <Button variant="outline" id={fieldId} dir={dir} className="w-44 justify-start font-normal">
          <CalendarIcon data-icon="inline-start" className={cn(dir === 'rtl' ? 'ml-2' : 'mr-2')} />
          {displayValue ? (
            <span>{displayValue}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder || 'Pick a date'}</span>
          )}
          <ChevronDownIcon
            data-icon="inline-end"
            className={cn(dir === 'rtl' ? 'mr-auto' : 'ml-auto')}
          />
        </Button>
      }
    />
  );
}

function SingleDatePicker({
  captionLayout = 'label',
  label,
  id,
  placeholder,
  showInput = false,
  parseNaturalLanguage = false,
  formatStr,
  showTime = false,
  timeProps,
  value: controlledValue,
  defaultValue,
  onChange,
  dir = 'ltr',
  locale,
  dateFnsLocale,
  helperText,
  className,
}: SingleDatePickerProps) {
  const fieldId = id || useId();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useControlled<Date | undefined>({
    controlled: controlledValue,
    default: defaultValue,
    name: 'SingleDatePicker',
    state: 'value',
  });

  const [month, setMonth] = useState<Date | undefined>(date);

  // Sync calendar focus month when date changes
  useEffect(() => {
    if (date) {
      setMonth(date);
    }
  }, [date]);

  // Formatted date string for input / display
  const displayValue = useMemo(() => {
    return formatDateValue(date, dateFnsLocale, formatStr);
  }, [date, dateFnsLocale, formatStr]);

  // Input typing state
  const [inputValue, setInputValue] = useState('');

  // Update input text when display value changes
  useEffect(() => {
    setInputValue(displayValue);
  }, [displayValue]);

  // Handle single date selection
  const handleSingleSelect = (newDate: Date | undefined) => {
    setDate(newDate);
    onChange?.(newDate);
    if (!showInput || captionLayout === 'dropdown') {
      setOpen(false);
    }
  };

  // Handle input text changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    if (parseNaturalLanguage) {
      const parsed = parseDate(val);
      if (parsed && isValid(parsed)) {
        setDate(parsed);
        onChange?.(parsed);
      }
    } else {
      const parsed = new Date(val);
      if (parsed && isValid(parsed) && !isNaN(parsed.getTime())) {
        setDate(parsed);
        onChange?.(parsed);
      }
    }
  };

  // Input helper/description rendering
  const computedHelperText = useMemo(() => {
    if (parseNaturalLanguage && helperText && date) {
      const formatted = formatDateValue(date, dateFnsLocale, formatStr);
      return helperText.replace('{date}', formatted || '');
    }
    return helperText;
  }, [parseNaturalLanguage, helperText, date, dateFnsLocale, formatStr]);

  const datePickerCore = (
    <Field className={className}>
      {label && <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>}
      <Popover open={open} onOpenChange={setOpen}>
        <SingleDatePickerTrigger
          showInput={showInput}
          fieldId={fieldId}
          inputValue={inputValue}
          placeholder={placeholder}
          parseNaturalLanguage={parseNaturalLanguage}
          dir={dir}
          displayValue={displayValue}
          handleInputChange={handleInputChange}
          setOpen={setOpen}
        />
        <PopoverContent
          className="w-auto p-0 overflow-hidden"
          align={dir === 'rtl' ? 'end' : 'start'}
          dir={dir}
        >
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSingleSelect}
            defaultMonth={date}
            month={month}
            onMonthChange={setMonth}
            dir={dir}
            locale={locale}
            captionLayout={captionLayout}
          />
        </PopoverContent>
      </Popover>
      {computedHelperText && (
        <div className="px-1 text-sm text-muted-foreground mt-1">{computedHelperText}</div>
      )}
    </Field>
  );

  if (showTime) {
    return (
      <FieldGroup className={cn('flex-row', className)}>
        {datePickerCore}
        <Field className="w-32">
          {label && <FieldLabel htmlFor={`${fieldId}-time`}>Time</FieldLabel>}
          <Input
            type="time"
            id={`${fieldId}-time`}
            step="1"
            className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
            dir={dir}
            {...timeProps}
          />
        </Field>
      </FieldGroup>
    );
  }

  return datePickerCore;
}

interface DateRangePickerTriggerProps {
  fieldId: string;
  dir: 'ltr' | 'rtl';
  displayValue: string;
  placeholder?: string;
}

function DateRangePickerTrigger({
  fieldId,
  dir,
  displayValue,
  placeholder,
}: DateRangePickerTriggerProps) {
  return (
    <PopoverTrigger
      render={
        <Button
          variant="outline"
          id={fieldId}
          dir={dir}
          className="w-60 px-2.5 justify-start font-normal"
        >
          <CalendarIcon data-icon="inline-start" className={cn(dir === 'rtl' ? 'ml-2' : 'mr-2')} />
          {displayValue ? (
            <span>{displayValue}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder || 'Pick a date'}</span>
          )}
        </Button>
      }
    />
  );
}

function DateRangePicker({
  captionLayout = 'label',
  numberOfMonths,
  label,
  id,
  placeholder,
  formatStr,
  value: controlledValue,
  defaultValue,
  onChange,
  dir = 'ltr',
  locale,
  dateFnsLocale,
  helperText,
  className,
}: DateRangePickerProps) {
  const fieldId = id || useId();
  const [open, setOpen] = useState(false);
  const [range, setRange] = useControlled<DateRange | undefined>({
    controlled: controlledValue,
    default: defaultValue,
    name: 'DateRangePicker',
    state: 'value',
  });

  const [month, setMonth] = useState<Date | undefined>(range?.from);

  // Sync calendar focus month when range starting date changes
  useEffect(() => {
    if (range?.from) {
      setMonth(range.from);
    }
  }, [range?.from]);

  // Formatted date range string for input / display
  const displayValue = useMemo(() => {
    return formatRangeValue(range, dateFnsLocale, formatStr);
  }, [range, dateFnsLocale, formatStr]);

  // Handle range date selection
  const handleRangeSelect = (newRange: DateRange | undefined) => {
    setRange(newRange);
    onChange?.(newRange);
  };

  return (
    <Field className={className}>
      {label && <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>}
      <Popover open={open} onOpenChange={setOpen}>
        <DateRangePickerTrigger
          fieldId={fieldId}
          dir={dir}
          displayValue={displayValue}
          placeholder={placeholder}
        />
        <PopoverContent
          className="w-auto p-0 overflow-hidden"
          align={dir === 'rtl' ? 'end' : 'start'}
          dir={dir}
        >
          <Calendar
            mode="range"
            selected={range}
            onSelect={handleRangeSelect}
            defaultMonth={range?.from}
            month={month}
            onMonthChange={setMonth}
            numberOfMonths={numberOfMonths ?? 2}
            dir={dir}
            locale={locale}
            captionLayout={captionLayout}
          />
        </PopoverContent>
      </Popover>
      {helperText && <div className="px-1 text-sm text-muted-foreground mt-1">{helperText}</div>}
    </Field>
  );
}

export type DatePickerProps<TMode extends 'single' | 'range' = 'single'> = TMode extends 'range'
  ? DateRangePickerProps
  : SingleDatePickerProps;

export function DatePicker<TMode extends 'single' | 'range' = 'single'>(
  props: DatePickerProps<TMode>,
) {
  if (props.mode === 'range') {
    return <DateRangePicker {...(props as DateRangePickerProps)} />;
  }
  return <SingleDatePicker {...(props as SingleDatePickerProps)} />;
}
