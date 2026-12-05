import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface AlertProps {
  type?: 'success' | 'error' | 'info';
  variant?: 'success' | 'error' | 'info';
  message: string;
  onDismiss?: () => void;
  onClose?: () => void;
}

export const Alert: React.FC<AlertProps> = ({ type, variant, message, onDismiss, onClose }) => {
  const alertType = type || variant || 'info';
  const dismiss = onDismiss || onClose;
  const styles = {
    success: { surface: 'border-brand-200 bg-brand-50', text: 'text-brand-800', Icon: CheckCircle2 },
    error: { surface: 'border-red-200 bg-red-50', text: 'text-red-800', Icon: AlertCircle },
    info: { surface: 'border-brand-200 bg-brand-50', text: 'text-brand-800', Icon: Info },
  };
  const { surface, text, Icon } = styles[alertType];

  return (
    <div className={clsx('flex items-start gap-3 rounded-xl border px-4 py-3', surface)} role={alertType === 'error' ? 'alert' : 'status'} aria-live={alertType === 'error' ? 'assertive' : 'polite'} aria-atomic="true">
      <Icon className={clsx('mt-0.5 size-5 shrink-0', text)} aria-hidden="true" />
      <p className={clsx('flex-1 text-sm font-medium leading-relaxed', text)}>{message}</p>
      {dismiss && <button type="button" onClick={dismiss} aria-label="Dismiss message" className={clsx('flex size-7 shrink-0 items-center justify-center rounded-lg hover:bg-black/5', text)}><X className="size-4" aria-hidden="true" /></button>}
    </div>
  );
};
