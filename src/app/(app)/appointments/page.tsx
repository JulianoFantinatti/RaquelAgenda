
// src/app/(app)/appointments/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { CalendarDays, CalendarPlus, Loader2, Search, User, Settings2, X, ListFilter, SlidersHorizontal } from "lucide-react"; 
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { AppointmentsPageSkeleton } from "@/components/skeletons/AppointmentsPageSkeleton";
import { useAppointmentsPageLogic, type AppointmentViewType, type GroupedAppointments } from "@/hooks/useAppointmentsPageLogic";
import { Calendar } from "@/components/ui/calendar";
import { AppointmentCalendarItem } from "@/components/appointments/AppointmentCalendarItem";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ptBR } from 'date-fns/locale';
import { format as fnsFormat } from 'date-fns';
import { MultiSelect } from "@/components/ui/multi-select";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const statusOptions: { value: AppointmentStatus, label: string }[] = [
  { value: 'Pendente', label: 'Pendente' },
  { value: 'Confirmado_Cliente', label: 'Confirmado (Cliente)' },
  { value: 'Confirmado_Designer', label: 'Confirmado (Designer)' },
  { value: 'Confirmado_Mutuo', label: 'Confirmado (Mútuo)' },
  { value: 'Concluido', label: 'Concluído' },
  { value: 'Cancelado_Cliente', label: 'Cancelado (Cliente)' },
  { value: 'Cancelado_Designer', label: 'Cancelado (Designer)' },
  { value: 'Reagendado', label: 'Reagendado' },
];


export default function AppointmentsPage() {
  const { 
    userProfile, 
    loading, 
    appointments, 
    selectedDate,
    currentMonth,
    handleDateSelect,
    handleMonthChange,
    daysWithAppointments,
    handleDeleteAppointment,
    handleConfirmAppointment,
    handleCancelAppointment,
    handleStatusChange,
    
    viewType,
    setViewType,
    displayedAppointments,
    listTitle,

    filterClientNameText,
    setFilterClientNameText,
    filterServiceNameText,
    setFilterServiceNameText,
    filterNotesText,
    setFilterNotesText,
    filterStatus,
    setFilterStatus,
    clearFilters,
    hasActiveFilters,
   } = useAppointmentsPageLogic();

  const isMobile = useIsMobile();
  const [mobileFiltersVisible, setMobileFiltersVisible] = useState(false);

  if (loading || !userProfile || userProfile.role !== 'designer') {
    return <AppointmentsPageSkeleton />;
  }

  const renderAppointmentList = (groupedAppts: GroupedAppointments[], titleSuffix: string, isLoadingBaseAppointments: boolean) => {
    if (isLoadingBaseAppointments && appointments.length === 0) { 
      return (
        <div className="space-y-3 py-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Carregando agendamentos...</p>
        </div>
      );
    }
    
    if (groupedAppts.length === 0) {
      const noAppointmentsMessage = hasActiveFilters
        ? `Nenhum agendamento encontrado com os filtros aplicados para ${titleSuffix.toLowerCase()}.`
        : `Não há agendamentos para ${titleSuffix.toLowerCase()}.`;
      return (
        <EmptyState
          icon={<CalendarDays className="mx-auto h-12 w-12" />}
          title="Nenhum agendamento"
          description={noAppointmentsMessage}
          cardClassName="border-muted-foreground/20 shadow-none bg-card/50"
          contentClassName="py-6"
        />
      );
    }
    return (
      <div className="space-y-6">
        {groupedAppts.map(({ date, appointments: dayAppointments }) => (
          <div key={date.toISOString()} className="space-y-3">
            <h3 className="text-lg font-semibold text-primary-foreground/90 border-b border-primary/20 pb-1.5 mb-3">
              {fnsFormat(date, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </h3>
            {dayAppointments.length > 0 ? (
              dayAppointments.map((apt) => (
                <AppointmentCalendarItem 
                  key={apt.id} 
                  appointment={apt} 
                  onDelete={handleDeleteAppointment}
                  onConfirm={handleConfirmAppointment}
                  onCancel={handleCancelAppointment}
                  onStatusChange={handleStatusChange}
                />
              ))
            ) : (
              <p className="text-sm text-muted-foreground pl-1">Nenhum agendamento para este dia.</p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-2">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary-foreground">Gerenciar Agendamentos</h1>
          <p className="text-muted-foreground">Visualize, crie e edite os agendamentos dos seus clientes.</p>
        </div>
        <Button asChild>
          <Link href="/appointments/new">
            <CalendarPlus className="mr-2 h-5 w-5" /> Novo Agendamento
          </Link>
        </Button>
      </div>

      <div className="md:hidden mb-6">
        <Button
            variant="outline"
            className="w-full"
            onClick={() => setMobileFiltersVisible(prev => !prev)}
        >
            <SlidersHorizontal className="mr-2 h-4 w-4" />
            {mobileFiltersVisible ? 'Ocultar Filtros e Calendário' : 'Exibir Filtros e Calendário'}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-y-6 md:gap-x-8 lg:gap-x-12">
        <div className={cn(
            "md:w-[278px] flex-shrink-0 flex-col gap-6 md:flex",
            isMobile ? (mobileFiltersVisible ? 'flex' : 'hidden') : 'flex'
        )}>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => handleDateSelect(date)} 
            month={currentMonth}
            onMonthChange={handleMonthChange}
            locale={ptBR}
            className="rounded-md border shadow-md bg-card p-3 self-start w-full"
            modifiers={{ hasAppointments: daysWithAppointments }}
            modifiersClassNames={{
              hasAppointments: 'relative !bg-primary/10 text-primary-foreground rounded-md before:content-[""] before:absolute before:bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-primary',
            }}
            disabled={(date) => loading && appointments.length === 0}
          />
          <Card className="shadow-md w-full">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center justify-between">
                <div className="flex items-center">
                  <Settings2 className="mr-2 h-5 w-5 text-primary" /> Filtros
                </div>
                {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters} className="text-xs text-muted-foreground hover:text-primary">
                        <X className="mr-1 h-3 w-3" /> Limpar
                    </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="client-name-filter" className="text-sm font-medium">Nome do Cliente</Label>
                 <div className="relative">
                    <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        id="client-name-filter"
                        type="text" 
                        placeholder="Buscar por nome do cliente..." 
                        value={filterClientNameText} 
                        onChange={(e) => setFilterClientNameText(e.target.value)}
                        className="pl-8" 
                    />
                </div>
              </div>
              <div>
                <Label htmlFor="service-name-filter" className="text-sm font-medium">Nome do Serviço</Label>
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        id="service-name-filter"
                        type="text" 
                        placeholder="Buscar por nome do serviço..." 
                        value={filterServiceNameText} 
                        onChange={(e) => setFilterServiceNameText(e.target.value)}
                        className="pl-8" 
                    />
                </div>
              </div>
               <div>
                <Label htmlFor="status-filter" className="text-sm font-medium">Status</Label>
                <div className="relative">
                    <ListFilter className="absolute left-2.5 top-3 h-4 w-4 text-muted-foreground" />
                    <MultiSelect
                        options={statusOptions}
                        selected={filterStatus}
                        onChange={setFilterStatus}
                        placeholder="Filtrar por status..."
                        className="w-full"
                        triggerClassName="pl-8"
                    />
                </div>
              </div>
              <div>
                <Label htmlFor="notes-filter" className="text-sm font-medium">Observação</Label>
                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        id="notes-filter"
                        type="text" 
                        placeholder="Buscar nas observações..." 
                        value={filterNotesText} 
                        onChange={(e) => setFilterNotesText(e.target.value)}
                        className="pl-8" 
                    />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="flex-1 min-w-0">
          <div className="mb-4">
            <ToggleGroup
              type="single"
              defaultValue="month"
              value={viewType}
              onValueChange={(value) => { if (value) setViewType(value as AppointmentViewType); }}
              className="justify-start"
            >
              <ToggleGroupItem value="month" aria-label="Visualizar por Mês">Mês</ToggleGroupItem>
              <ToggleGroupItem value="week" aria-label="Visualizar por Semana">Semana</ToggleGroupItem>
              <ToggleGroupItem value="day" aria-label="Visualizar por Dia">Dia</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <h2 className="text-xl font-headline font-semibold mb-4 text-primary-foreground border-b pb-2">
            {listTitle}
          </h2>
          {renderAppointmentList(displayedAppointments, listTitle, loading)}
        </div>
      </div>
      
       {appointments.length === 0 && !loading && !hasActiveFilters && ( 
        <div className="mt-10">
          <EmptyState
            icon={<CalendarDays className="mx-auto h-16 w-16" />}
            title="Nenhum agendamento para exibir"
            description="Crie novos agendamentos para seus clientes ou aguarde eles aparecerem aqui."
            actionButton={
              <Button asChild variant="secondary">
                <Link href="/appointments/new">
                  <CalendarPlus className="mr-2 h-4 w-4" /> Criar Agendamento
                </Link>
              </Button>
            }
            cardClassName="border-muted-foreground/20"
          />
        </div>
      )}
    </div>
  );
}
