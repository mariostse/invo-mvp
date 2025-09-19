import React, { useEffect, useMemo, useRef, useState } from 'react';

export interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  currency: string;
  value: number;
  onChange: (nextValue: number) => void;
  debounceMs?: number;
}

function normalizeToNumber(input: string): number {
  if (!input) return 0;
  const normalized = input
    .replace(/[^0-9,.-]/g, '')
    .replace(/(,)(?=.*[,\.])/g, '.')
    .replace(/(\.(?=.*\.))/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

const MoneyInput: React.FC<MoneyInputProps> = ({
  currency,
  value,
  onChange,
  debounceMs = 200,
  onBlur,
  className = '',
  ...props
}) => {
  const formatter = useMemo(() => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    currencyDisplay: 'symbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 6
  }), [currency]);

  const [displayValue, setDisplayValue] = useState<string>(() => formatter.format(value || 0));
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplayValue(formatter.format(value || 0));
  }, [value, formatter]);

  const emitChange = (next: number) => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      onChange(next);
    }, debounceMs);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDisplayValue(raw);
    emitChange(normalizeToNumber(raw));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numeric = normalizeToNumber(e.target.value);
    onChange(numeric);
    setDisplayValue(formatter.format(numeric));
    if (onBlur) onBlur(e);
  };

  return (
    <div className={`relative ${className}`}>
      <input
        inputMode="decimal"
        aria-label={`Amount in ${currency}`}
        aria-describedby={props['aria-describedby']}
        aria-valuemin={0}
        aria-valuemax={999999999}
        aria-valuenow={value}
        aria-valuetext={`${currency} ${value.toFixed(2)}`}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        className="w-full rounded-full border bg-secondary placeholder-muted-foreground transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-0 border-border focus:border-primary focus:ring-primary px-4 py-2.5 text-right"
        style={{ color: 'var(--percentage-positive)' }}
        {...props}
      />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground select-none">
        {new Intl.NumberFormat(undefined, { style: 'currency', currency }).formatToParts(0).find(p => p.type === 'currency')?.value || '$'}
      </span>
    </div>
  );
};

export default MoneyInput;


