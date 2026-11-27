import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
    // Raised buttons sit on a hard shadow and "press" into it on click.
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold transition-[transform,box-shadow,background-color] duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
    {
        variants: {
            variant: {
                primary: 'raised bg-primary text-primary-foreground',
                secondary: 'raised bg-card text-foreground hover:bg-highlight-soft',
                outline: 'raised bg-card text-foreground hover:bg-highlight',
                ghost: 'hover:bg-highlight hover:text-foreground',
                destructive: 'raised bg-destructive text-destructive-foreground',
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
