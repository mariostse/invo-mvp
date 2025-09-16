import React from 'react';

interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

const NativeSelect: React.FC<NativeSelectProps> = ({
  error,
  helperText,
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  const baseClasses = `
    block px-3 py-2 border border-border rounded-lg text-foreground
    focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
    disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed
    ${fullWidth ? 'w-full' : ''}
    ${error ? 'border-destructive focus:ring-destructive focus:border-destructive' : ''}
    ${className}
  `.trim();

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      <select
        className={baseClasses}
        style={{ backgroundColor: '#4A5568' }}
        {...props}
      >
        {children}
      </select>
      
      {error && (
        <p className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
      
      {helperText && !error && (
        <p className="mt-1 text-sm text-muted-foreground">
          {helperText}
        </p>
      )}
    </div>
  );
};

export default NativeSelect;
