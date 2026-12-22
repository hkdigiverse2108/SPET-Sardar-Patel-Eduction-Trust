import { useEffect, useId, useRef, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { format, isValid, parse } from 'date-fns';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/common/utils/common.utils';
import './DatePicker.css';

export interface DatePickerProps {
  /** ISO date string (YYYY-MM-DD) */
  value?: string;
  /** Called with ISO date string (YYYY-MM-DD) or empty string when cleared */
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
  /** Visual style: 'editorial' matches auth pages, 'default' matches main app theme */
  variant?: 'default' | 'editorial';
  /** Popover horizontal alignment relative to trigger */
  align?: 'left' | 'right';
  /** Earliest selectable date */
  minDate?: Date;
  /** Latest selectable date */
  maxDate?: Date;
  /** Earliest year shown in dropdown (defaults to 1940) */
  startYear?: number;
  /** Latest year shown in dropdown (defaults to currentYear + 5) */
  endYear?: number;
  /** Display format for the trigger text (date-fns format, defaults to 'dd MMM yyyy') */
  displayFormat?: string;
  /** Show left calendar icon (defaults to true) */
  showIcon?: boolean;
}

function parseISODate(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = parse(value, 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : undefined;
}

function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Shared calendar date picker built on react-day-picker with SPET styling.
 * Supports both the editorial auth theme and the main app light/dark theme.
 */
export function DatePicker({
  value,
  onChange,
  label,
  placeholder = 'Select date',
  error,
  required,
  disabled,
  id,
  name,
  className,
  variant = 'default',
  align = 'left',
  minDate,
  maxDate,
  startYear = 1940,
  endYear = new Date().getFullYear() + 5,
  displayFormat = 'dd MMM yyyy',
  showIcon = true,
}: DatePickerProps) {
  const generatedId = useId();
  const fieldId = id || name || generatedId;
  const selectedDate = parseISODate(value);

  const [isOpen, setIsOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [month, setMonth] = useState<Date>(() => selectedDate ?? new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedDate) {
      setMonth(selectedDate);
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenAbove(spaceBelow < 360 && rect.top > 360);
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (date: Date | undefined) => {
    if (!date) return;
    onChange(toISODate(date));
    setMonth(date);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange('');
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date();
    if (minDate && today < minDate) return;
    if (maxDate && today > maxDate) return;
    onChange(toISODate(today));
    setMonth(today);
    setIsOpen(false);
  };

  const startMonth = new Date(startYear, 0, 1);
  const endMonth = new Date(endYear, 11, 31);

  const disabledMatchers: Array<{ before: Date } | { after: Date }> = [];
  if (minDate) disabledMatchers.push({ before: minDate });
  if (maxDate) disabledMatchers.push({ after: maxDate });

  const todayDisabled =
    Boolean(minDate && new Date() < minDate) || Boolean(maxDate && new Date() > maxDate);

  return (
    <div
      ref={containerRef}
      className={cn(
        'spet-datepicker',
        variant === 'editorial' && 'spet-datepicker--editorial',
        className
      )}
    >
      {label && (
        <label htmlFor={fieldId} className="spet-datepicker__label">
          {label} {required && <span className="spet-datepicker__required">*</span>}
        </label>
      )}

      <button
        id={fieldId}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={label || placeholder}
        onClick={handleToggle}
        className={cn(
          'spet-datepicker__trigger',
          isOpen && 'is-open',
          error && 'is-invalid'
        )}
      >
        <span className="spet-datepicker__trigger-main">
          {showIcon && (
            <span className="spet-datepicker__icon" aria-hidden="true">
              <CalendarIcon size={variant === 'editorial' ? 17 : 15} strokeWidth={1.75} />
            </span>
          )}
          <span className={cn('spet-datepicker__value', !selectedDate && 'is-placeholder')}>
            {selectedDate ? format(selectedDate, displayFormat) : placeholder}
          </span>
        </span>
        <span className="spet-datepicker__chevron" aria-hidden="true">
          <ChevronDown size={15} strokeWidth={1.8} />
        </span>
      </button>

      {error && <span className="spet-datepicker__error">{error}</span>}

      {isOpen && (
        <div
          role="dialog"
          aria-label={label ? `${label} calendar` : 'Calendar'}
          className={cn(
            'spet-datepicker__popover',
            align === 'right' && 'is-align-right',
            openAbove && 'is-above'
          )}
        >
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            month={month}
            onMonthChange={setMonth}
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
            disabled={disabledMatchers}
            showOutsideDays
            classNames={{
              root: 'spet-cal-root',
              months: 'spet-cal-months',
              month: 'spet-cal-month',
              month_caption: 'spet-cal-caption',
              caption_label: 'spet-cal-caption-label',
              dropdowns: 'spet-cal-dropdowns',
              dropdown_root: 'spet-cal-dropdown-root',
              dropdown: 'spet-cal-dropdown',
              nav: 'spet-cal-nav',
              button_previous: 'spet-cal-nav-btn',
              button_next: 'spet-cal-nav-btn',
              month_grid: 'spet-cal-grid',
              weekdays: 'spet-cal-weekdays',
              weekday: 'spet-cal-weekday',
              weeks: 'spet-cal-weeks',
              week: 'spet-cal-week',
              day: 'spet-cal-day',
              day_button: 'spet-cal-day-btn',
              selected: 'is-selected',
              today: 'is-today',
              outside: 'is-outside',
              disabled: 'is-disabled',
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === 'left' ? (
                  <ChevronLeft size={15} strokeWidth={2} />
                ) : (
                  <ChevronRight size={15} strokeWidth={2} />
                ),
            }}
          />

          <div className="spet-datepicker__footer">
            <button
              type="button"
              className="spet-datepicker__footer-btn spet-datepicker__footer-btn--clear"
              onClick={handleClear}
              disabled={!selectedDate}
            >
              Clear
            </button>
            <button
              type="button"
              className="spet-datepicker__footer-btn spet-datepicker__footer-btn--today"
              onClick={handleToday}
              disabled={todayDisabled}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
