import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../../utils/helpers';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  showPasswordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, showPasswordToggle, type = 'text', className, id, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const inputType = showPasswordToggle ? (visible ? 'text' : 'password') : type;
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-semibold text-brand-slate">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 text-brand-primary">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={cn(
              'h-12 w-full rounded-xl border bg-white text-sm text-brand-navy placeholder:text-slate-400 transition-colors',
              leftIcon ? 'pl-11' : 'pl-4',
              showPasswordToggle ? 'pr-16' : 'pr-4',
              error
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-sky-200 hover:border-brand-primary/60 focus:border-brand-primary',
              'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
              className
            )}
            {...props}
          />
          {showPasswordToggle && (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              className="absolute right-3 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold uppercase tracking-wide text-brand-primary hover:bg-brand-bg-tint"
              aria-label={visible ? 'Hide password' : 'Show password'}
            >
              {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{visible ? 'Hide' : 'Show'}</span>
            </button>
          )}
        </div>
        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        {!error && hint && <p className="text-xs text-brand-subtext">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
