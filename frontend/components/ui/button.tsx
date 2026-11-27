import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
    {
        variants: {
            variant: {
                primary: 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90',
                secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/70',
                outline: 'border border-border bg-transparent hover:bg-accent',
                ghost: 'hover:bg-accent hover:text-accent-foreground',
                destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
            },
            size: { sm: 'h-9 px-3 max-sm:h-11', md: 'h-11 px-5', lg: 'h-12 px-7 text-base' },
        },
        defaultVariants: { variant: 'primary', size: 'md' },
    }
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
        VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, ...props }, ref) => (
        <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    )
);
Button.displayName = 'Button';
export { buttonVariants };
