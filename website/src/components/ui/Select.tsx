import { type ReactNode, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/helpers';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  error,
  leftIcon,
  options,
  placeholder,
  className,
  id,
  ...props
}: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-semibold text-brand-slate">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-brand-primary">
            {leftIcon}
          </span>
        )}
        <select
          id={selectId}
          className={cn(
            'h-12 w-full appearance-none rounded-xl border bg-white text-sm text-brand-navy transition-colors pr-10',
            leftIcon ? 'pl-11' : 'pl-4',
            error
              ? 'border-rose-400 focus:border-rose-500'
              : 'border-sky-200 hover:border-brand-primary/60 focus:border-brand-primary',
            'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-brand-primary" />
      </div>
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
