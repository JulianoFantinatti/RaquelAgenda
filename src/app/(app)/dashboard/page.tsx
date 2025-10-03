
"use client";

import { useDashboardPageLogic } from "@/hooks/useDashboardPageLogic";
import { DashboardPageSkeleton } from "@/components/skeletons/DashboardPageSkeleton";
import { DashboardStatCard } from "@/components/dashboard/DashboardStatCard";
import { UpcomingAppointmentCard } from "@/components/dashboard/UpcomingAppointmentCard";
import { MonthlyRevenueChart } from "@/components/dashboard/MonthlyRevenueChart";
import { AppointmentStatusChart } from "@/components/dashboard/AppointmentStatusChart";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { CalendarClock, Users, Scissors, DollarSign, AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";


const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export default function DashboardPage() {
  const {
    userProfile,
    loading,
    stats,
    chartsData,
    error,
  } = useDashboardPageLogic();

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return <DashboardPageSkeleton />;
  }

  if (error) {
    return (
      <div className="container mx-auto py-8 text-center">
         <EmptyState
          icon={<AlertCircle className="w-16 h-16 text-destructive" />}
          title="Erro ao Carregar Dashboard"
          description={error}
          cardClassName="border-destructive bg-destructive/10"
        />
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Bem-vinda, {userProfile.displayName || 'Designer'}! Aqui está um resumo da sua atividade.</p>
      </div>
      
      {/* Stat Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <DashboardStatCard
          icon={DollarSign}
          title="Receita do Mês"
          value={formatCurrency(stats.monthlyRevenue)}
          footerText={`${stats.completedAppointmentsMonth} agendamentos concluídos`}
          linkHref="/finance"
        />
        <DashboardStatCard
          icon={CalendarClock}
          title="Próximos Agendamentos"
          value={stats.upcomingAppointments}
          footerText="Agendamentos pendentes ou confirmados"
          linkHref="/appointments"
        />
        <DashboardStatCard
          icon={Users}
          title="Total de Clientes"
          value={stats.totalClients}
          footerText="Clientes com e sem login"
          linkHref="/clients"
        />
        <DashboardStatCard
          icon={Scissors}
          title="Serviços Oferecidos"
          value={stats.totalServices}
          footerText="Serviços ativos"
          linkHref="/services"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main column with charts */}
        <div className="lg:col-span-2 space-y-8">
          <ChartCard
            title="Receita Mensal (Últimos 6 Meses)"
            description="Receita total de agendamentos concluídos a cada mês."
          >
            <MonthlyRevenueChart data={chartsData.revenueByMonth} />
          </ChartCard>
          <ChartCard
            title="Status dos Agendamentos (Mês Atual)"
            description="Distribuição dos status de todos os agendamentos no mês corrente."
          >
            <AppointmentStatusChart data={chartsData.appointmentsByStatus} />
          </ChartCard>
        </div>

        {/* Sidebar column for next appointment */}
        <div className="lg:col-span-1">
          <UpcomingAppointmentCard appointment={stats.nextAppointment} />
        </div>
      </div>
    </div>
  );
}
