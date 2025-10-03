
// src/components/common/EmptyState.tsx
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  actionButton?: ReactNode;
  cardClassName?: string;
  contentClassName?: string;
}

export function EmptyState({ icon, title, description, actionButton, cardClassName, contentClassName }: EmptyStateProps) {
  return (
    <Card className={cardClassName}>
      <CardContent className={`flex flex-col items-center justify-center text-center py-10 ${contentClassName}`}>
        <div className="mb-4 text-muted-foreground">{icon}</div>
        <h3 className="text-xl font-semibold mb-2 text-primary-foreground">{title}</h3>
        <p className="text-muted-foreground mb-6">{description}</p>
        {actionButton && <div>{actionButton}</div>}
      </CardContent>
    </Card>
  );
}
