
// src/app/(app)/clients/new/page.tsx
"use client";

import { ClientForm } from "@/components/clients/ClientForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useNewClientPageLogic } from "@/hooks/useNewClientPageLogic";

export default function NewClientPage() {
  const { userProfile, loading } = useNewClientPageLogic();

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return (
      <div className="container mx-auto py-8">
        <Skeleton className="h-8 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-6" />
        <div className="max-w-2xl mx-auto">
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-[350px] w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Adicionar Novo Cliente</h1>
        <p className="text-muted-foreground">Preencha os detalhes abaixo para cadastrar um novo cliente (sem login).</p>
      </div>
      <div className="max-w-2xl mx-auto">
        <ClientForm />
      </div>
    </div>
  );
}
