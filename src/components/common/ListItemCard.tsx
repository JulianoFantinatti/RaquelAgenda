// src/components/common/ListItemCard.tsx
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ListItemCardProps {
  children: ReactNode;
  className?: string;
}

export function ListItemCard({ children, className }: ListItemCardProps) {
  return (
    <li
      className={cn(
        "p-4 border rounded-lg shadow-sm bg-card hover:shadow-md transition-shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4",
        className
      )}
    >
      {children}
    </li>
  );
}
