
// src/components/dashboard/DashboardStatCard.tsx
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from 'lucide-react';

interface DashboardStatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  footerText: string;
  linkHref: string;
}

export function DashboardStatCard({ icon: Icon, title, value, footerText, linkHref }: DashboardStatCardProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow flex flex-col">
      <CardHeader className="flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-3xl font-bold text-primary-foreground">{value}</div>
        <p className="text-xs text-muted-foreground">{footerText}</p>
      </CardContent>
      <CardFooter className="pt-4 border-t">
         <Button asChild variant="ghost" size="sm" className="w-full justify-start text-sm p-2 h-auto">
          <Link href={linkHref}>
            Ver detalhes <ArrowRight className="ml-auto h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
