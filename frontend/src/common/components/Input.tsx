import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/common/utils/common.utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="form-field">
        {label && (
          <label htmlFor={inputId} className="form-label">
            {label} {props.required && <span style={{ color: 'var(--danger)' }}>*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn('form-input', className)}
          style={error ? { borderColor: 'var(--danger)' } : undefined}
          {...props}
        />
        {error && <span className="form-error">{error}</span>}
        {!error && hint && (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{hint}</span>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';
