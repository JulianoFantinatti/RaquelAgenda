
// src/app/(app)/clients/edit/[clientId]/page.tsx
"use client";

import { ClientForm } from "@/components/clients/ClientForm";
import { EditClientPageSkeleton } from "@/components/skeletons/EditClientPageSkeleton";
import { useEditClientPageLogic } from "@/hooks/useEditClientPageLogic";

export default function EditClientPage() {
  const { designerProfile, loading, clientData, isLoginClient } = useEditClientPageLogic();

  if (loading || !designerProfile || designerProfile.role !== 'designer') {
    return <EditClientPageSkeleton />;
  }

  if (!clientData && !loading) { 
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-headline font-bold text-destructive">Cliente não encontrado</h1>
        <p className="text-muted-foreground">O cliente que você está tentando editar não existe ou foi removido.</p>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      {/* Title and description are now handled inside ClientForm or its wrapper */}
      <div className="max-w-2xl mx-auto">
        {clientData && <ClientForm initialData={clientData} isLoginClient={isLoginClient} />}
      </div>
    </div>
  );
}
