
// src/components/common/UnderConstructionNotice.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction } from 'lucide-react';

interface UnderConstructionNoticeProps {
  title?: string;
  description?: string;
  message?: string;
}

export function UnderConstructionNotice({
  title = "Em Desenvolvimento",
  description = "Esta funcionalidade ainda está sendo construída.",
  message = "Volte em breve para mais novidades!"
}: UnderConstructionNoticeProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center text-center py-12">
        <Construction className="w-16 h-16 text-primary mb-4" />
        <p className="text-lg text-muted-foreground">
          {message}
        </p>
      </CardContent>
    </Card>
  );
}
