import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type SelectHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import type { SelectOption } from '@/common/types/common.types';
import { cn } from '@/common/utils/common.utils';
import './Select.css';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

/**
 * Custom-styled accessible dropdown rendered via Portal so it is never
 * clipped or covered by animated sibling cards or overflow containers.
 */
export function Select({
  label,
  error,
  options,
  placeholder,
  className,
  id,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
  name,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || name || generatedId;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const [openAbove, setOpenAbove] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(() =>
    String(value ?? defaultValue ?? '')
  );
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  const currentValue = value !== undefined ? String(value) : internalValue;
  const allOptions: SelectOption[] = placeholder
    ? [{ label: placeholder, value: '' }, ...options]
    : options;

  const selectedOption = allOptions.find((opt) => String(opt.value) === currentValue);
  const displayLabel = selectedOption?.label ?? placeholder ?? 'Select...';

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const shouldFlip = spaceBelow < 240 && rect.top > 240;
    setOpenAbove(shouldFlip);
    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      right: 'auto',
      width: rect.width,
      zIndex: 9999,
      ...(shouldFlip
        ? { bottom: window.innerHeight - rect.top + 6, top: 'auto' }
        : { top: rect.bottom + 6, bottom: 'auto' }),
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();

    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, updatePosition]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
      const idx = allOptions.findIndex((o) => String(o.value) === currentValue);
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
    setIsOpen((prev) => !prev);
  };

  const commitValue = (nextVal: string) => {
    if (value === undefined) {
      setInternalValue(nextVal);
    }
    if (onChange) {
      const syntheticEvent = {
        target: { value: nextVal, name: name ?? '' },
        currentTarget: { value: nextVal, name: name ?? '' },
      } as ChangeEvent<HTMLSelectElement>;
      onChange(syntheticEvent);
    }
    setIsOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        toggleOpen();
      } else {
        setHighlightedIndex((prev) => Math.min(allOptions.length - 1, prev + 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isOpen) {
        setHighlightedIndex((prev) => Math.max(0, prev - 1));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (isOpen && highlightedIndex >= 0 && allOptions[highlightedIndex] && !allOptions[highlightedIndex].disabled) {
        e.preventDefault();
        commitValue(String(allOptions[highlightedIndex].value));
      }
    }
  };

  return (
    <div ref={containerRef} className={cn('spet-select', className)}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
        </label>
      )}

      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={rest['aria-label'] || label || placeholder || 'Select option'}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={cn(
          'spet-select__trigger',
          isOpen && 'is-open',
          error && 'is-invalid'
        )}
      >
        <span
          className={cn(
            'spet-select__value',
            (!selectedOption || currentValue === '') && placeholder && 'is-placeholder'
          )}
        >
          {displayLabel}
        </span>
        <span className="spet-select__chevron" aria-hidden="true">
          <ChevronDown size={15} strokeWidth={2} />
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            className={cn('spet-select__menu', openAbove && 'is-above')}
          >
            {allOptions.map((opt, idx) => {
              const optVal = String(opt.value);
              const isSelected = optVal === currentValue;
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={`${optVal}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => commitValue(optVal)}
                  className={cn(
                    'spet-select__option',
                    isSelected && 'is-selected',
                    !isSelected && isHighlighted && 'is-highlighted'
                  )}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {opt.label}
                  </span>
                  {isSelected && <Check size={14} strokeWidth={2.4} style={{ flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
