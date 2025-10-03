
// src/app/(app)/appointments/edit/[appointmentId]/page.tsx
"use client";

import { AppointmentForm } from "@/components/appointments/AppointmentForm";
import { EditAppointmentPageSkeleton } from "@/components/skeletons/EditAppointmentPageSkeleton";
import { useEditAppointmentPageLogic } from "@/hooks/useEditAppointmentPageLogic";
import { useParams } from "next/navigation";

export default function EditAppointmentPage() {
  const params = useParams();
  const appointmentId = typeof params.appointmentId === 'string' ? params.appointmentId : undefined;
  
  const { userProfile, loading, appointmentData } = useEditAppointmentPageLogic(appointmentId);

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return <EditAppointmentPageSkeleton />;
  }

  if (!appointmentData && !loading) { 
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-headline font-bold text-destructive">Agendamento não encontrado</h1>
        <p className="text-muted-foreground">O agendamento que você está tentando editar não existe ou foi removido.</p>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Editar Agendamento</h1>
        <p className="text-muted-foreground">Modifique os detalhes do agendamento abaixo.</p>
      </div>
      <div className="max-w-2xl mx-auto">
        {appointmentData && <AppointmentForm initialData={appointmentData} isEditing={true} />}
      </div>
    </div>
  );
}
