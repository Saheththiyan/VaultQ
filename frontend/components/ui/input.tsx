import * as React from 'react';
import { cn } from '@/lib/utils';

const field =
    'w-full rounded-lg border-2 border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground transition focus-visible:outline-none focus-visible:shadow-hard-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-50';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => <input ref={ref} className={cn(field, 'h-11', className)} {...props} />
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => <textarea ref={ref} className={cn(field, 'py-3 resize-none', className)} {...props} />
);
Textarea.displayName = 'Textarea';
