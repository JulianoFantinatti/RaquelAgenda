
// src/app/(app)/settings/page.tsx
"use client";

import { UnderConstructionNotice } from "@/components/common/UnderConstructionNotice";
import { Skeleton } from "@/components/ui/skeleton";
import { useSettingsPageLogic } from "@/hooks/useSettingsPageLogic";

export default function SettingsPage() {
  const { userProfile, loading } = useSettingsPageLogic();

  if (loading || !userProfile || userProfile.role !== 'designer') {
     return (
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <Skeleton className="h-8 w-1/4" />
          <Skeleton className="h-4 w-1/2 mt-1" />
        </div>
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Configurações</h1>
        <p className="text-muted-foreground">Ajustes e preferências do sistema.</p>
      </div>
      <UnderConstructionNotice 
        description="Esta página de configurações ainda está sendo construída."
        message="Volte em breve para mais opções de configuração!"
      />
    </div>
  );
}
