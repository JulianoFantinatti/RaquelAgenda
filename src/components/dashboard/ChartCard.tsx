
// src/components/dashboard/ChartCard.tsx
import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from '../ui/skeleton';

interface ChartCardProps {
  title: string;
  description: string;
  children: ReactNode;
  isLoading?: boolean;
}

export function ChartCard({ title, description, children, isLoading = false }: ChartCardProps) {
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="w-full h-[250px]" />
        ) : (
          <div className="w-full h-[250px]">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
