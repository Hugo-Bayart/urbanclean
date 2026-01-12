import React from 'react';
import { cn } from '@/lib/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  fullWidth?: boolean;
  children: React.ReactNode;
}

/**
 * Composant Button réutilisable
 * Variants : primary (bleu accent) ou ghost (transparent)
 * Support du full-width pour mobile
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', fullWidth = false, className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'flex items-center justify-center',
          'px-6 py-3 rounded-2xl font-semibold transition-all duration-200',
          'focus-ring disabled:opacity-50 disabled:cursor-not-allowed',
          'min-h-[44px] active:scale-[0.98]',
          {
            'bg-accent text-white hover:bg-accent/90 shadow-lg shadow-accent/20':
              variant === 'primary',
            'bg-transparent text-foreground hover:bg-card border border-card':
              variant === 'ghost',
            'w-full': fullWidth,
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
