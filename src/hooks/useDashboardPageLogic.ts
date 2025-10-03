
// src/hooks/useDashboardPageLogic.ts
"use client";

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { collection, query, where, onSnapshot, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment, Service, Client, UserProfile, AppointmentStatus } from '@/lib/types';
import { startOfMonth, endOfMonth, subMonths, format, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toDate } from 'date-fns-tz';

const safeConvertToDate = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0); 
};


export function useDashboardPageLogic() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<(Client | UserProfile)[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'designer') {
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userProfile) {
        if (!authLoading) setDataLoading(false);
        return;
    }
    
    setDataLoading(true);
    setError(null);
    
    const appointmentsQuery = query(collection(db, "appointments"), where("designerId", "==", userProfile.uid));
    const servicesQuery = query(collection(db, "services"), where("designerId", "==", userProfile.uid));
    const manualClientsQuery = query(collection(db, "clients"), where("designerId", "==", userProfile.uid));
    const loginClientsQuery = query(collection(db, "users"), where("role", "==", "client"));
    
    const unsubs: (() => void)[] = [];

    unsubs.push(onSnapshot(appointmentsQuery, (snapshot) => {
        setAppointments(snapshot.docs.map(doc => ({
            id: doc.id, ...doc.data(),
            startTime: safeConvertToDate(doc.data().startTime),
            endTime: safeConvertToDate(doc.data().endTime),
        } as Appointment)));
    }, (e) => setError("Falha ao carregar agendamentos.")));

    unsubs.push(onSnapshot(servicesQuery, (snapshot) => {
        setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    }, (e) => setError("Falha ao carregar serviços.")));
    
    const fetchClients = async () => {
        try {
            const manualClientsSnap = await getDocs(manualClientsQuery);
            const loginClientsSnap = await getDocs(loginClientsQuery);
            const allClients = [
                ...manualClientsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client)),
                ...loginClientsSnap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile))
            ];
            setClients(allClients);
        } catch (e) {
            setError("Falha ao carregar clientes.");
        }
    };
    
    fetchClients(); // Fetch clients once, can be converted to snapshot if real-time is needed

    Promise.all([
        getDocs(appointmentsQuery),
        getDocs(servicesQuery),
        fetchClients(),
    ]).catch(() => {
        // Errors are handled inside snapshots/fetch
    }).finally(() => {
        setDataLoading(false);
    });

    return () => unsubs.forEach(unsub => unsub());

  }, [userProfile, authLoading]);

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);

    const completedInMonth = appointments.filter(apt =>
        apt.status === 'Concluido' &&
        apt.startTime >= currentMonthStart &&
        apt.startTime <= currentMonthEnd
    );

    const monthlyRevenue = completedInMonth.reduce((sum, apt) => sum + apt.servicePrice, 0);

    const upcomingAppointments = appointments.filter(apt =>
        ['Pendente', 'Confirmado_Cliente', 'Confirmado_Designer', 'Confirmado_Mutuo'].includes(apt.status) &&
        apt.startTime >= now
    );
    
    const nextAppointment = upcomingAppointments.sort((a,b) => a.startTime.getTime() - b.startTime.getTime())[0] || null;

    return {
        monthlyRevenue,
        completedAppointmentsMonth: completedInMonth.length,
        upcomingAppointments: upcomingAppointments.length,
        totalClients: clients.length,
        totalServices: services.length,
        nextAppointment,
    };
  }, [appointments, clients, services]);

  const chartsData = useMemo(() => {
    // Revenue data for the last 6 months
    const revenueByMonth = Array.from({ length: 6 }).map((_, i) => {
        const date = subMonths(new Date(), i);
        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);
        const monthName = format(date, 'MMM/yy', { locale: ptBR });

        const total = appointments
            .filter(apt => apt.status === 'Concluido' && apt.startTime >= monthStart && apt.startTime <= monthEnd)
            .reduce((sum, apt) => sum + apt.servicePrice, 0);

        return { name: monthName, receita: total };
    }).reverse();

    // Appointments by status for the current month
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);
    
    const appointmentsInMonth = appointments.filter(apt =>
        apt.startTime >= currentMonthStart && apt.startTime <= currentMonthEnd
    );

    const statusCounts = appointmentsInMonth.reduce((acc, apt) => {
        acc[apt.status] = (acc[apt.status] || 0) + 1;
        return acc;
    }, {} as Record<AppointmentStatus, number>);

    const statusColors: Record<AppointmentStatus, string> = {
        Pendente: "hsl(var(--chart-3))",
        Confirmado_Cliente: "hsl(var(--chart-2))",
        Confirmado_Designer: "hsl(var(--chart-2))",
        Confirmado_Mutuo: "hsl(var(--chart-1))",
        Concluido: "hsl(var(--chart-5))",
        Cancelado_Cliente: "hsl(var(--destructive))",
        Cancelado_Designer: "hsl(var(--destructive))",
        Reagendado: "hsl(var(--chart-4))",
    };

    const appointmentsByStatus = Object.entries(statusCounts).map(([name, value]) => ({
        name,
        value,
        fill: statusColors[name as AppointmentStatus] || "hsl(var(--muted))",
    }));

    return { revenueByMonth, appointmentsByStatus };
  }, [appointments]);


  return {
    userProfile,
    loading: authLoading || dataLoading,
    stats,
    chartsData,
    error,
  };
}
