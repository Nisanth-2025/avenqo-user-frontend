import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}) => {
  const isBusy = isLoading || loading;
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 active:translate-y-px motion-reduce:transition-none';
  const variants = {
    primary: 'border border-brand-600 bg-brand-600 text-white hover:border-brand-700 hover:bg-brand-700',
    secondary: 'border border-line bg-surface text-ink shadow-input hover:bg-canvas',
    ghost: 'text-muted hover:bg-canvas hover:text-ink',
  };
  const sizes = {
    sm: 'min-h-9 px-3.5 py-2 text-sm',
    md: 'min-h-10 px-5 py-2.5 text-sm',
    lg: 'min-h-12 px-6 py-3 text-base',
  };

  return (
    <button
      className={twMerge(clsx(base, variants[variant], sizes[size], fullWidth && 'w-full'), className)}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      {...props}
    >
      {isBusy ? <><Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /><span>Please wait…</span></> : children}
    </button>
  );
};
