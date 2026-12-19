import type { SelectHTMLAttributes } from 'react';
import type { SelectOption } from '@/common/types/common.types';
import { cn } from '@/common/utils/common.utils';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  error,
  options,
  placeholder,
  className,
  id,
  ...props
}: SelectProps) {
  const selectId = id || props.name;
  return (
    <div className="form-field">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label} {props.required && <span style={{ color: 'var(--danger)' }}>*</span>}
        </label>
      )}
      <select id={selectId} className={cn('form-select', className)} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
