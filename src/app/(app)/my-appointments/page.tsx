// src/app/(app)/my-appointments/page.tsx

"use client";

import { Button } from "@/components/ui/button";
import { CalendarDays, CalendarPlus } from "lucide-react";
import Link from "next/link";
import { MyAppointmentsPageSkeleton } from "@/components/skeletons/MyAppointmentsPageSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ClientAppointmentCard } from "@/components/appointments/ClientAppointmentCard";
import { useMyAppointmentsPageLogic } from "@/hooks/useMyAppointmentsPageLogic";

export default function MyAppointmentsPage() {
  const { 
    userProfile, 
    loading, 
    appointments,
    handleConfirmAppointment,
    handleCancelAppointment 
  } = useMyAppointmentsPageLogic();

  if (loading || !userProfile || userProfile.role !== 'client') {
     return <MyAppointmentsPageSkeleton />;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary-foreground">Meus Agendamentos</h1>
          <p className="text-muted-foreground">Olá, {userProfile.displayName}! Visualize e gerencie seus horários.</p>
        </div>
        <Button asChild>
          <Link href="/schedule">
            <CalendarPlus className="mr-2 h-5 w-5" /> Agendar Novo Horário
          </Link>
        </Button>
      </div>

      {appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="w-16 h-16" />}
          title="Nenhum agendamento encontrado"
          description="Você ainda não possui agendamentos. Que tal marcar um horário?"
          actionButton={
            <Button asChild>
              <Link href="/schedule"> <CalendarPlus className="mr-2 h-4 w-4" /> Agendar Novo Horário</Link>
            </Button>
          }
          cardClassName="bg-card/50"
        />
      ) : (
        <div className="space-y-6">
          {appointments.map(apt => (
            <ClientAppointmentCard 
              key={apt.id} 
              appointment={apt}
              onConfirm={handleConfirmAppointment}
              onCancel={handleCancelAppointment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
