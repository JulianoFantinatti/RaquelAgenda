// src/app/(app)/client-dashboard/page.tsx
"use client";

import { useClientDashboardPageLogic } from "@/hooks/useClientDashboardPageLogic";
import { ClientDashboardPageSkeleton } from "@/components/skeletons/ClientDashboardPageSkeleton";
import { ClientDashboardStatCard } from "@/components/dashboard/ClientDashboardStatCard";
import { ClientAppointmentCard } from "@/components/appointments/ClientAppointmentCard";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CalendarCheck2, CalendarClock, CalendarDays, CalendarPlus, History, Scissors } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ClientDashboardPage() {
  const { 
    userProfile, 
    loading, 
    stats,
    topServices,
    upcomingAppointments,
    handleConfirmAppointment,
    handleCancelAppointment 
  } = useClientDashboardPageLogic();

  if (loading || !userProfile || userProfile.role !== 'client') {
    return <ClientDashboardPageSkeleton />;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary-foreground">Meu Dashboard</h1>
          <p className="text-muted-foreground">Olá, {userProfile.displayName}! Bem-vindo(a) ao seu painel.</p>
        </div>
        <Button asChild>
          <Link href="/schedule">
            <CalendarPlus className="mr-2 h-5 w-5" /> Agendar Horário
          </Link>
        </Button>
      </div>
      
      {/* Stat Cards */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <ClientDashboardStatCard
          icon={CalendarClock}
          title="Próximos Agendamentos"
          value={stats.upcoming}
          description="Agendamentos pendentes ou confirmados."
        />
        <ClientDashboardStatCard
          icon={CalendarCheck2}
          title="Concluídos no Mês"
          value={stats.completedInMonth}
          description="Serviços finalizados no mês atual."
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column for upcoming appointments */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
              <h2 className="text-2xl font-headline font-semibold text-primary-foreground">Seus Próximos Horários</h2>
              <Button asChild variant="outline">
                <Link href="/my-appointments">
                  Ver todos os agendamentos <CalendarDays className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            {upcomingAppointments.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="w-16 h-16" />}
                title="Nenhum agendamento futuro"
                description="Você não possui horários marcados. Que tal agendar um novo?"
                actionButton={
                  <Button asChild>
                    <Link href="/schedule"> <CalendarPlus className="mr-2 h-4 w-4" /> Agendar Novo Horário</Link>
                  </Button>
                }
                cardClassName="bg-card/50 mt-4"
              />
            ) : (
              <div className="space-y-6">
                {upcomingAppointments.map(apt => (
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
        </div>

        {/* Right column for top services */}
        <div className="lg:col-span-1">
          <Card className="shadow-lg h-full">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Scissors className="mr-2 h-6 w-6 text-primary" />
                Serviços Mais Utilizados
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topServices.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-4">
                  Nenhum serviço concluído para exibir.
                </p>
              ) : (
                <ul className="space-y-4">
                  {topServices.map((service, index) => (
                    <li key={index} className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary font-bold text-sm">
                          {index + 1}
                        </span>
                        <span className="font-medium text-foreground">{service.name}</span>
                      </div>
                      <Badge variant="secondary" className="font-semibold">
                        {service.count} {service.count > 1 ? 'vezes' : 'vez'}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
