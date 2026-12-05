import React, { forwardRef, useId } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || label?.toLowerCase().split(' ').join('-') || generatedId;
    const helperId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && <label htmlFor={inputId} className="block text-sm font-medium text-neutral-700">{label}</label>}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={helperId}
          className={twMerge(
            clsx(
              'block w-full rounded-xl border bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-neutral-400',
              'transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0',
              error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-line focus:border-brand-500 focus:ring-brand-100',
            ),
            className,
          )}
          {...props}
        />
        {error && <p id={`${inputId}-error`} className="text-xs text-red-700" role="alert">{error}</p>}
        {hint && !error && <p id={`${inputId}-hint`} className="text-xs text-muted">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
