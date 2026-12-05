import React, { forwardRef, useId } from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, options, id, className, disabled, ...rest }, ref) => {
    const generatedId = useId();
    const uid = id ?? label?.toLowerCase().split(' ').join('-') ?? generatedId;
    const helperId = error ? `${uid}-err` : hint ? `${uid}-hint` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && <label htmlFor={uid} className="block text-sm font-medium text-neutral-700">{label}</label>}
        <div className="relative">
          <select
            ref={ref}
            id={uid}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={helperId}
            className={clsx(
              'block w-full appearance-none rounded-xl border bg-surface px-4 py-2.5 pr-10 text-sm text-ink',
              'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-0',
              error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-line hover:border-neutral-300',
              disabled && 'cursor-not-allowed bg-canvas text-muted',
              className,
            )}
            {...rest}
          >
            {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-muted"><ChevronDown className="size-4" aria-hidden="true" /></div>
        </div>
        {error && <p id={`${uid}-err`} className="text-xs text-red-700" role="alert">{error}</p>}
        {hint && !error && <p id={`${uid}-hint`} className="text-xs text-muted">{hint}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
