
// src/hooks/useEditAppointmentPageLogic.ts
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment } from '@/lib/types';
import { useToast } from './use-toast';
import { toDate } from 'date-fns-tz';

const safeConvertToDateFromTimestamp = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  // console.warn("Invalid or missing timestamp, using epoch as fallback.", timestampField);
  return new Date(0); 
};


export function useEditAppointmentPageLogic(appointmentId?: string) {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [appointmentData, setAppointmentData] = useState<Appointment | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'designer') {
      toast({ title: "Acesso Negado", description: "Você não tem permissão para editar agendamentos.", variant: "destructive" });
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authLoading, router, toast]);

  useEffect(() => {
    if (authLoading || !userProfile || userProfile.role !== 'designer' || !appointmentId) {
      if(!appointmentId && !authLoading && userProfile?.role === 'designer'){
        // This case might happen if the hook is called without an ID when it's expected.
        // Consider if redirecting or just setting loading to false is appropriate.
        // For now, just ensuring dataLoading doesn't hang.
      }
      setDataLoading(false);
      return;
    }

    const fetchAppointment = async () => {
      setDataLoading(true);
      try {
        const appointmentDocRef = doc(db, "appointments", appointmentId);
        const appointmentDocSnap = await getDoc(appointmentDocRef);

        if (appointmentDocSnap.exists()) {
          const data = appointmentDocSnap.data();
          const fetchedAppointment = { 
            id: appointmentDocSnap.id, 
            ...data,
            startTime: safeConvertToDateFromTimestamp(data.startTime),
            endTime: safeConvertToDateFromTimestamp(data.endTime),
            createdAt: safeConvertToDateFromTimestamp(data.createdAt),
            updatedAt: safeConvertToDateFromTimestamp(data.updatedAt),
          } as Appointment;
          
          if (fetchedAppointment.designerId === userProfile.uid) {
            setAppointmentData(fetchedAppointment);
          } else {
            toast({ title: "Acesso Negado", description: "Este agendamento não pertence a você.", variant: "destructive" });
            setAppointmentData(null);
            router.push('/appointments');
          }
        } else {
          toast({ title: "Não Encontrado", description: "Agendamento não encontrado.", variant: "destructive" });
          setAppointmentData(null);
          router.push('/appointments');
        }
      } catch (error) {
        console.error("Error fetching appointment:", error);
        toast({ title: "Erro ao Carregar", description: "Não foi possível carregar os dados do agendamento.", variant: "destructive" });
        setAppointmentData(null);
        router.push('/appointments');
      } finally {
        setDataLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId, userProfile, authLoading, router, toast]);
  
  const loading = authLoading || dataLoading;

  return { userProfile, loading, appointmentData };
}
