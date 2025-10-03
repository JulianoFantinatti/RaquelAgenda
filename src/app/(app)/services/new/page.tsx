
// src/app/(app)/services/new/page.tsx
"use client";

import { ServiceForm } from "@/components/services/ServiceForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useNewServicePageLogic } from "@/hooks/useNewServicePageLogic";

export default function NewServicePage() {
  const { userProfile, loading } = useNewServicePageLogic();

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return (
      <div className="container mx-auto py-8">
        <Skeleton className="h-8 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-6" />
        <div className="max-w-3xl mx-auto">
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-[500px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Adicionar Novo Serviço</h1>
        <p className="text-muted-foreground">Preencha os detalhes abaixo para cadastrar um novo serviço.</p>
      </div>
      <div className="max-w-3xl mx-auto">
        <ServiceForm />
      </div>
    </div>
  );
}
