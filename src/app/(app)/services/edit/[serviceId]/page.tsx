
// src/app/(app)/services/edit/[serviceId]/page.tsx
"use client";

import { ServiceForm } from "@/components/services/ServiceForm";
import { EditServicePageSkeleton } from "@/components/skeletons/EditServicePageSkeleton";
import { useEditServicePageLogic } from "@/hooks/useEditServicePageLogic";
import { useParams } from "next/navigation";

export default function EditServicePage() {
  const params = useParams();
  const serviceId = typeof params.serviceId === 'string' ? params.serviceId : undefined;
  
  const { userProfile, loading, serviceData } = useEditServicePageLogic(serviceId);

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return <EditServicePageSkeleton />;
  }

  if (!serviceData && !loading) { 
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-headline font-bold text-destructive">Serviço não encontrado</h1>
        <p className="text-muted-foreground">O serviço que você está tentando editar não existe ou foi removido.</p>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Editar Serviço</h1>
        <p className="text-muted-foreground">Modifique os detalhes do serviço abaixo.</p>
      </div>
      <div className="max-w-3xl mx-auto">
        {serviceData && <ServiceForm initialData={serviceData} />}
      </div>
    </div>
  );
}

