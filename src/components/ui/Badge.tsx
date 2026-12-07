import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'success' | 'warning' | 'info' | 'neutral';
  children: ReactNode;
  className?: string;
}

const variants = {
  success: 'bg-green-50 text-green-700 border-green-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  info: 'bg-blue-50 text-blue-700 border-blue-200',
  neutral: 'bg-gray-50 text-gray-700 border-gray-200',
};

export default function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
