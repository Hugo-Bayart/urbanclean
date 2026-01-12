import React from 'react';
import { cn } from '@/lib/cn';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * Composant Card réutilisable
 * Style Uber-like : fond gris, coins arrondis, ombre douce
 */
export const Card: React.FC<CardProps> = ({ children, className, onClick }) => {
  const isClickable = !!onClick;
  
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-card rounded-2xl p-4 shadow-lg',
        'transition-all duration-200',
        {
          'cursor-pointer hover:bg-card-hover active:scale-[0.98]': isClickable,
        },
        className
      )}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {children}
    </div>
  );
};
