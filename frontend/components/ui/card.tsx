import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('rounded-2xl border border-border bg-card/70 shadow-xl shadow-black/20 backdrop-blur', className)} {...props} />;
}
