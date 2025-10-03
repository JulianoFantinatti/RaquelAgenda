
// src/app/(app)/appointments/new/page.tsx
"use client";

import { AppointmentForm } from "@/components/appointments/AppointmentForm";
import { Skeleton } from "@/components/ui/skeleton";
import { useNewAppointmentPageLogic } from "@/hooks/useNewAppointmentPageLogic";

export default function NewAppointmentPage() {
  const { userProfile, loading } = useNewAppointmentPageLogic();

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return (
      <div className="container mx-auto py-8">
        <Skeleton className="h-8 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-6" />
        <div className="max-w-2xl mx-auto">
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Novo Agendamento</h1>
        <p className="text-muted-foreground">Preencha os detalhes abaixo para criar um novo agendamento.</p>
      </div>
      <div className="max-w-2xl mx-auto">
        <AppointmentForm />
      </div>
    </div>
  );
}
