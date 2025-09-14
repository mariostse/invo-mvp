import React, { forwardRef } from 'react';
import { TextField, TextFieldProps } from '@mui/material';

export interface TextareaProps extends Omit<TextFieldProps, 'multiline'> {
  rows?: number;
  maxRows?: number;
}

export const Textarea = forwardRef<HTMLDivElement, TextareaProps>(
  ({ rows = 4, maxRows, ...props }, ref) => {
    return (
      <TextField
        ref={ref}
        multiline
        rows={rows}
        maxRows={maxRows}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
