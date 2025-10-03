
// src/hooks/useAppointmentsPageLogic.ts
"use client";

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { collection, query, where, onSnapshot, DocumentData, QuerySnapshot, orderBy, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { isSameDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, format as fnsFormat, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toDate } from 'date-fns-tz';
import { useToast } from './use-toast';

const safeConvertToDate = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0); 
};

export type AppointmentViewType = 'month' | 'week' | 'day';

export interface GroupedAppointments {
  date: Date;
  appointments: Appointment[];
}

export function useAppointmentsPageLogic() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [viewType, setViewType] = useState<AppointmentViewType>('month');

  const [filterClientNameText, setFilterClientNameText] = useState<string>("");
  const [filterServiceNameText, setFilterServiceNameText] = useState<string>("");
  const [filterNotesText, setFilterNotesText] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus[]>([]);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'designer') {
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userProfile || userProfile.role !== 'designer') {
      setAppointmentsLoading(false);
      if(!authLoading && (!userProfile || userProfile.role !== 'designer')) {
         setAppointments([]);
      }
      return;
    }

    setAppointmentsLoading(true);
    const appointmentsCollectionRef = collection(db, "appointments");
    const q = query(
      appointmentsCollectionRef,
      where("designerId", "==", userProfile.uid),
      orderBy("startTime") 
    );

    const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const fetchedAppointments: Appointment[] = [];
      const now = new Date();
      const updates: Promise<void>[] = [];

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const id = docSnap.id;
        if (!id || typeof id !== 'string' || id.trim() === "") {
            console.warn("Skipping appointment with invalid ID:", docSnap.id, data);
            return;
        }

        const appointment = {
          id: id,
          ...data,
          startTime: safeConvertToDate(data.startTime),
          endTime: safeConvertToDate(data.endTime),
          createdAt: safeConvertToDate(data.createdAt),
          updatedAt: safeConvertToDate(data.updatedAt),
        } as Appointment;
        
        const applicableStatuses: AppointmentStatus[] = ['Pendente', 'Confirmado_Cliente', 'Confirmado_Designer', 'Confirmado_Mutuo'];
        if (appointment.endTime < now && applicableStatuses.includes(appointment.status)) {
            const appointmentDocRef = doc(db, "appointments", appointment.id);
            updates.push(updateDoc(appointmentDocRef, {
                status: "Concluido",
                updatedAt: serverTimestamp(),
            }));
            appointment.status = "Concluido";
        }
        
        fetchedAppointments.push(appointment);
      });

      if (updates.length > 0) {
        Promise.all(updates).catch(error => {
            console.error("Error auto-updating appointment statuses:", error);
            toast({
                title: "Erro em auto-finalização",
                description: "Houve um problema ao atualizar agendamentos passados para 'Concluído'.",
                variant: "destructive",
            });
        });
      }

      setAppointments(fetchedAppointments);
      setAppointmentsLoading(false);
    }, (error) => {
      console.error("Error fetching appointments: ", error);
      toast({
        title: "Erro ao buscar agendamentos",
        description: "Não foi possível carregar os agendamentos.",
        variant: "destructive",
      });
      setAppointmentsLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, toast]);


  const handleDateSelect = useCallback((date: Date | undefined) => {
    const newSelectedDate = date || new Date();
    setSelectedDate(newSelectedDate);
    if (newSelectedDate.getMonth() !== currentMonth.getMonth() || newSelectedDate.getFullYear() !== currentMonth.getFullYear()) {
      setCurrentMonth(newSelectedDate);
    }
  }, [currentMonth]);

  const handleMonthChange = useCallback((month: Date) => {
    setCurrentMonth(month);
  }, []);

  const daysWithAppointments = useMemo(() => {
    return appointments.map(apt => apt.startTime).filter(Boolean) as Date[];
  }, [appointments]);

  const applyFilters = useCallback((apts: Appointment[]): Appointment[] => {
    return apts.filter(apt => {
      const clientNameMatch = filterClientNameText 
        ? apt.clientName?.toLowerCase().includes(filterClientNameText.toLowerCase())
        : true;
      const serviceNameMatch = filterServiceNameText
        ? apt.serviceName?.toLowerCase().includes(filterServiceNameText.toLowerCase())
        : true;
      const notesMatch = filterNotesText 
        ? apt.notes?.toLowerCase().includes(filterNotesText.toLowerCase()) 
        : true;
      const statusMatch = filterStatus.length > 0
        ? filterStatus.includes(apt.status)
        : true;
      return clientNameMatch && serviceNameMatch && notesMatch && statusMatch;
    });
  }, [filterClientNameText, filterServiceNameText, filterNotesText, filterStatus]);

  const displayedAppointments: GroupedAppointments[] = useMemo(() => {
    let filteredByDateRange: Appointment[] = [];

    if (viewType === 'day') {
      filteredByDateRange = appointments.filter(apt => apt.startTime && isSameDay(apt.startTime, selectedDate));
    } else if (viewType === 'week') {
      const weekStart = startOfWeek(selectedDate, { locale: ptBR });
      const weekEnd = endOfWeek(selectedDate, { locale: ptBR });
      filteredByDateRange = appointments.filter(apt => apt.startTime && isWithinInterval(apt.startTime, { start: weekStart, end: weekEnd }));
    } else { // month view
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);
      filteredByDateRange = appointments.filter(apt => apt.startTime && isWithinInterval(apt.startTime, { start: monthStart, end: monthEnd }));
    }
    
    const textFilteredAppointments = applyFilters(filteredByDateRange);
    const sortedAppointments = textFilteredAppointments.sort((a,b) => (a.startTime?.getTime() || 0) - (b.startTime?.getTime() || 0));

    const groupedMap = new Map<string, { date: Date, appointments: Appointment[] }>();
    sortedAppointments.forEach(apt => {
      if (apt.startTime) {
        const dayStartNormalized = startOfDay(apt.startTime);
        const dateKey = fnsFormat(dayStartNormalized, "yyyy-MM-dd");

        if (!groupedMap.has(dateKey)) {
          groupedMap.set(dateKey, { date: dayStartNormalized, appointments: [] });
        }
        groupedMap.get(dateKey)!.appointments.push(apt);
      }
    });

    return Array.from(groupedMap.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime());
      
  }, [appointments, selectedDate, currentMonth, viewType, applyFilters]);
  
  const listTitle = useMemo(() => {
    if (viewType === 'day') {
        return `Agendamentos para ${fnsFormat(selectedDate, "PPP", { locale: ptBR })}`;
    } else if (viewType === 'week') {
        const weekStart = startOfWeek(selectedDate, { locale: ptBR });
        const weekEnd = endOfWeek(selectedDate, { locale: ptBR });
        if (isSameDay(weekStart, weekEnd) && !isSameDay(selectedDate, weekStart)) { 
            return `Agendamentos para a semana de ${fnsFormat(weekStart, "dd/MM/yyyy", { locale: ptBR })}`;
        }
        return `Agendamentos para a semana de ${fnsFormat(weekStart, "dd/MM", { locale: ptBR })} a ${fnsFormat(weekEnd, "dd/MM/yyyy", { locale: ptBR })}`;
    } else { // month
        return `Agendamentos para ${fnsFormat(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}`;
    }
  }, [viewType, selectedDate, currentMonth]);

  const hasActiveFilters = useMemo(() => {
    return !!filterClientNameText || !!filterServiceNameText || !!filterNotesText || filterStatus.length > 0;
  }, [filterClientNameText, filterServiceNameText, filterNotesText, filterStatus]);


  const clearFilters = () => {
    setFilterClientNameText("");
    setFilterServiceNameText("");
    setFilterNotesText("");
    setFilterStatus([]);
  };

  const handleDeleteAppointment = useCallback(async (appointmentId: string) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para excluir agendamentos.", variant: "destructive" });
      return;
    }
    try {
      const appointmentDocRef = doc(db, "appointments", appointmentId);
      await deleteDoc(appointmentDocRef);
      toast({
        title: "Agendamento Excluído",
        description: "O agendamento foi excluído com sucesso.",
      });
    } catch (error) {
      console.error("Error deleting appointment: ", error);
      toast({
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o agendamento.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const handleConfirmAppointment = useCallback(async (appointment: Appointment) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para confirmar agendamentos.", variant: "destructive" });
      return;
    }

    const newStatus: AppointmentStatus = appointment.confirmedByClient ? 'Confirmado_Mutuo' : 'Confirmado_Designer';

    try {
      const appointmentDocRef = doc(db, "appointments", appointment.id);
      await updateDoc(appointmentDocRef, {
        confirmedByDesigner: true,
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      toast({
        title: "Agendamento Confirmado",
        description: "O agendamento foi confirmado com sucesso.",
      });
    } catch (error) {
      console.error("Error confirming appointment: ", error);
      toast({
        title: "Erro ao Confirmar",
        description: "Não foi possível confirmar o agendamento.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const handleCancelAppointment = useCallback(async (appointmentId: string) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para cancelar agendamentos.", variant: "destructive" });
      return;
    }
    try {
      const appointmentDocRef = doc(db, "appointments", appointmentId);
      await updateDoc(appointmentDocRef, {
        status: "Cancelado_Designer",
        confirmedByClient: false,
        confirmedByDesigner: false,
        updatedAt: serverTimestamp(),
      });
      toast({
        title: "Agendamento Cancelado",
        description: "O agendamento foi cancelado com sucesso.",
      });
    } catch (error) {
      console.error("Error cancelling appointment: ", error);
      toast({
        title: "Erro ao Cancelar",
        description: "Não foi possível cancelar o agendamento.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const handleStatusChange = useCallback(async (appointmentId: string, newStatus: AppointmentStatus) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para alterar o status.", variant: "destructive" });
      return;
    }

    const updatePayload: { [key: string]: any } = {
      status: newStatus,
      updatedAt: serverTimestamp(),
    };
    
    switch (newStatus) {
      case 'Pendente':
        updatePayload.confirmedByClient = false;
        updatePayload.confirmedByDesigner = false;
        break;
      case 'Confirmado_Mutuo':
        updatePayload.confirmedByClient = true;
        updatePayload.confirmedByDesigner = true;
        break;
      case 'Confirmado_Designer':
        updatePayload.confirmedByDesigner = true;
        break;
      case 'Confirmado_Cliente':
        updatePayload.confirmedByClient = true;
        break;
    }

    try {
      const appointmentDocRef = doc(db, "appointments", appointmentId);
      await updateDoc(appointmentDocRef, updatePayload);
      toast({
        title: "Status Atualizado",
        description: `O agendamento foi atualizado para "${newStatus}".`,
      });
    } catch (error) {
      console.error("Error updating status: ", error);
      toast({
        title: "Erro ao Atualizar",
        description: "Não foi possível alterar o status do agendamento.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);


  const overallLoading = authLoading || appointmentsLoading;

  return {
    userProfile,
    loading: overallLoading,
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
  };
}
