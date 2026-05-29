import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Alert({
  className,
  children,
  variant = 'default',
}: React.ComponentProps<'div'> & { variant?: 'default' | 'danger' | 'warning' }) {
  return (
    <div
      className={cn(
        'flex gap-3 rounded-lg border px-4 py-3 text-sm shadow-sm',
        variant === 'danger' &&
          'border-red-200 bg-red-50 text-red-900',
        variant === 'warning' &&
          'border-amber-200 bg-amber-50 text-amber-900',
        variant === 'default' &&
          'border-border bg-white text-foreground',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) {
    return null;
  }

  return <p className="text-xs font-medium text-red-600">{children}</p>;
}
