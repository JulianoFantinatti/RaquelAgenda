// src/hooks/useClientDashboardPageLogic.ts
"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { useToast } from './use-toast';
import { toDate } from 'date-fns-tz';
import { startOfMonth, endOfMonth } from 'date-fns';


const safeConvertToDate = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0); 
};

export function useClientDashboardPageLogic() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'client') {
      router.replace(userProfile.role === 'designer' ? '/dashboard' : '/login');
    }
  }, [userProfile, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userProfile || userProfile.role !== 'client') {
      if (!authLoading) setAppointmentsLoading(false);
      return;
    }

    setAppointmentsLoading(true);
    const appointmentsCollectionRef = collection(db, "appointments");
    const q = query(
      appointmentsCollectionRef,
      where("clientId", "==", userProfile.uid),
      orderBy("startTime", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedAppointments = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
        startTime: safeConvertToDate(docSnap.data().startTime),
        endTime: safeConvertToDate(docSnap.data().endTime),
      } as Appointment));
      setAppointments(fetchedAppointments);
      setAppointmentsLoading(false);
    }, (error) => {
      console.error("Error fetching client appointments: ", error);
      toast({
        title: "Erro ao buscar agendamentos",
        description: "Não foi possível carregar seus agendamentos.",
        variant: "destructive",
      });
      setAppointmentsLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, toast]);

  const stats = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    
    return {
      upcoming: appointments.filter(apt => apt.startTime >= now && (apt.status === 'Pendente' || apt.status.startsWith('Confirmado'))).length,
      completedInMonth: appointments.filter(apt => 
        apt.status === 'Concluido' &&
        apt.startTime >= monthStart &&
        apt.startTime <= monthEnd
      ).length,
    };
  }, [appointments]);

  const topServices = useMemo(() => {
    if (appointments.length === 0) {
      return [];
    }
    const serviceCounts = appointments
      .filter(apt => apt.status === 'Concluido')
      .reduce((acc, apt) => {
        if (apt.serviceName) {
          acc[apt.serviceName] = (acc[apt.serviceName] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 3);
  }, [appointments]);

  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(apt => apt.startTime >= now && (apt.status === 'Pendente' || apt.status.startsWith('Confirmado')))
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
      .slice(0, 3); // Show next 3
  }, [appointments]);

  const handleConfirmAppointment = useCallback(async (appointmentId: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    const newStatus: AppointmentStatus = appointment.confirmedByDesigner ? 'Confirmado_Mutuo' : 'Confirmado_Cliente';

    try {
      const appointmentDocRef = doc(db, "appointments", appointmentId);
      await updateDoc(appointmentDocRef, {
        confirmedByClient: true,
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      toast({
        title: "Agendamento Confirmado!",
        description: "Seu horário foi confirmado com sucesso.",
      });
    } catch (error) {
      console.error("Error confirming appointment: ", error);
      toast({
        title: "Erro ao Confirmar",
        description: "Não foi possível confirmar seu agendamento.",
        variant: "destructive",
      });
    }
  }, [appointments, toast]);

  const handleCancelAppointment = useCallback(async (appointmentId: string) => {
    try {
      const appointmentDocRef = doc(db, "appointments", appointmentId);
      await updateDoc(appointmentDocRef, {
        status: "Cancelado_Cliente",
        confirmedByClient: false,
        confirmedByDesigner: false,
        updatedAt: serverTimestamp(),
      });
      toast({
        title: "Agendamento Cancelado",
        description: "Seu horário foi cancelado.",
      });
    } catch (error) {
      console.error("Error cancelling appointment: ", error);
      toast({
        title: "Erro ao Cancelar",
        description: "Não foi possível cancelar seu agendamento.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const overallLoading = authLoading || appointmentsLoading;

  return { 
    userProfile, 
    loading: overallLoading, 
    stats,
    topServices,
    upcomingAppointments,
    handleConfirmAppointment,
    handleCancelAppointment
  };
}
