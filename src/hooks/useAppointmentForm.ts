// src/hooks/useAppointmentForm.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import type { UserProfile, Service, Appointment, AppointmentStatus, WeeklyAvailability, Client as ManualClient, DayAvailability, TimeBlock } from "@/lib/types";
import { useRouter } from "next/navigation";
import {
  format, getDay, parse, set,
  addMinutes,
  isWithinInterval as fnsIsWithinInterval,
  areIntervalsOverlapping as fnsAreIntervalsOverlapping,
  getHours, getMinutes
} from "date-fns";
import { toDate } from "date-fns-tz";
import { ptBR } from 'date-fns/locale';

// Unified client type for the dropdown
export interface UnifiedClientSelectItem {
  id: string; // uid for UserProfile, id for ManualClient
  name: string; // displayName for UserProfile, name for ManualClient
  isLoginClient: boolean;
  originalData: UserProfile | ManualClient;
}


const appointmentFormSchema = z.object({
  clientId: z.string().min(1, "Cliente é obrigatório."),
  serviceId: z.string().min(1, "Serviço é obrigatório."),
  date: z.date({ required_error: "Data é obrigatória." }),
  time: z.string().min(1, "Horário é obrigatório."), // Will be selected from available slots
  notes: z.string().optional(),
});

type AppointmentFormValues = z.infer<typeof appointmentFormSchema>;

const dayIndexToName: (keyof WeeklyAvailability)[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const safeConvertToDateFromTimestamp = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0); 
};

interface UseAppointmentFormProps {
  initialData?: Appointment | null;
}

export function useAppointmentForm({ initialData }: UseAppointmentFormProps = {}) {
  const { userProfile: designerProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const isEditing = !!initialData;

  const [unifiedClients, setUnifiedClients] = useState<UnifiedClientSelectItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [designerAvailability, setDesignerAvailability] = useState<WeeklyAvailability | null>(null);
  const [existingAppointments, setExistingAppointments] = useState<Appointment[]>([]);

  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [timeSlotsLoading, setTimeSlotsLoading] = useState(false);

  const [loginClientsLoading, setLoginClientsLoading] = useState(true);
  const [manualClientsLoading, setManualClientsLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [existingAppointmentsLoading, setExistingAppointmentsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      clientId: initialData?.clientId || "",
      serviceId: initialData?.serviceId || "",
      date: initialData?.startTime ? new Date(initialData.startTime) : undefined,
      time: initialData?.startTime ? format(new Date(initialData.startTime), "HH:mm", { locale: ptBR }) : "",
      notes: initialData?.notes || "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        clientId: initialData.clientId,
        serviceId: initialData.serviceId,
        date: new Date(initialData.startTime),
        time: format(new Date(initialData.startTime), "HH:mm", { locale: ptBR }),
        notes: initialData.notes || "",
      });
    }
  }, [initialData, form]);


  const selectedDateForSlots = form.watch("date");
  const selectedServiceIdForSlots = form.watch("serviceId");

  // Fetch login clients and manual clients, then combine them
  useEffect(() => {
    if (authLoading || !designerProfile || designerProfile.role !== 'designer') {
      setLoginClientsLoading(false);
      setManualClientsLoading(false);
      if (!authLoading && (!designerProfile || designerProfile.role !== 'designer')) {
        setUnifiedClients([]);
      }
      return;
    }

    let loginClientsData: UserProfile[] = [];
    let manualClientsData: ManualClient[] = [];

    const processAndSetUnifiedClients = () => {
      const mappedLoginClients: UnifiedClientSelectItem[] = loginClientsData.map(uc => ({
        id: uc.uid,
        name: uc.displayName || "Cliente Sem Nome",
        isLoginClient: true,
        originalData: uc,
      }));
      const mappedManualClients: UnifiedClientSelectItem[] = manualClientsData.map(mc => ({
        id: mc.id,
        name: mc.name,
        isLoginClient: false,
        originalData: mc,
      }));

      const allClients = [...mappedLoginClients, ...mappedManualClients];
      allClients.sort((a, b) => a.name.localeCompare(b.name));
      setUnifiedClients(allClients);
    };

    setLoginClientsLoading(true);
    const loginClientsQuery = query(collection(db, "users"), where("role", "==", "client"));
    const unsubscribeLoginClients = onSnapshot(loginClientsQuery, (querySnapshot) => {
      loginClientsData = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      processAndSetUnifiedClients();
      setLoginClientsLoading(false);
    }, (error) => {
      console.error("Error fetching login clients:", error);
      setLoginClientsLoading(false);
    });

    setManualClientsLoading(true);
    const manualClientsQuery = query(collection(db, "clients"), where("designerId", "==", designerProfile.uid));
    const unsubscribeManualClients = onSnapshot(manualClientsQuery, (querySnapshot) => {
      manualClientsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ManualClient));
      processAndSetUnifiedClients();
      setManualClientsLoading(false);
    }, (error) => {
      console.error("Error fetching manual clients:", error);
      setManualClientsLoading(false);
    });

    return () => {
      unsubscribeLoginClients();
      unsubscribeManualClients();
    };
  }, [designerProfile, authLoading, toast]);


  // Fetch services, availability, and existing appointments
  useEffect(() => {
    if (authLoading || !designerProfile || designerProfile.role !== 'designer') {
      setServicesLoading(false);
      setAvailabilityLoading(false);
      setExistingAppointmentsLoading(false);
       if (!authLoading && (!designerProfile || designerProfile.role !== 'designer')) {
        setServices([]);
        setDesignerAvailability(null);
        setExistingAppointments([]);
      }
      return;
    }

    setServicesLoading(true);
    const servicesQuery = query(collection(db, "services"), where("designerId", "==", designerProfile.uid));
    const unsubscribeServices = onSnapshot(servicesQuery, (querySnapshot) => {
      const servicesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service));
      setServices(servicesData.sort((a,b) => a.name.localeCompare(b.name)));
      setServicesLoading(false);
    }, (error) => {
      console.error("Error fetching services:", error);
      setServicesLoading(false);
    });

    setAvailabilityLoading(true);
    const userDocRef = doc(db, "users", designerProfile.uid);
    const unsubscribeAvailability = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const userData = docSnap.data() as UserProfile;
        setDesignerAvailability(userData.weeklyAvailability || null);
      } else {
        setDesignerAvailability(null);
      }
      setAvailabilityLoading(false);
    }, (error) => {
      console.error("Error fetching designer availability:", error);
      setAvailabilityLoading(false);
    });

    setExistingAppointmentsLoading(true);
    const appointmentsQuery = query(collection(db, "appointments"), where("designerId", "==", designerProfile.uid));
    const unsubscribeAppointments = onSnapshot(appointmentsQuery, (querySnapshot) => {
      const appointmentsData = querySnapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          startTime: safeConvertToDateFromTimestamp(data.startTime),
          endTime: safeConvertToDateFromTimestamp(data.endTime),
          createdAt: safeConvertToDateFromTimestamp(data.createdAt),
          updatedAt: safeConvertToDateFromTimestamp(data.updatedAt),
        } as Appointment;
      });
      setExistingAppointments(appointmentsData);
      setExistingAppointmentsLoading(false);
    }, (error) => {
      console.error("Error fetching existing appointments:", error);
      setExistingAppointmentsLoading(false);
    });

    return () => {
      unsubscribeServices();
      unsubscribeAvailability();
      unsubscribeAppointments();
    };
  }, [designerProfile, authLoading, toast]);

  const isDayDisabled = useCallback((date: Date): boolean => {
    if (!designerAvailability) return true;
    const dayOfWeekIndex = getDay(date);
    const dayName = dayIndexToName[dayOfWeekIndex];
    const dayAvailableData = designerAvailability[dayName];
    return !dayAvailableData || !dayAvailableData.active || dayAvailableData.timeBlocks.length === 0;
  }, [designerAvailability]);

  // Generate available time slots
  useEffect(() => {
    if (!selectedDateForSlots || !selectedServiceIdForSlots || !designerAvailability || services.length === 0) {
      setAvailableTimeSlots([]);
      if(!isEditing || (isEditing && initialData?.serviceId !== selectedServiceIdForSlots)) {
         form.setValue("time", ""); 
      }
      return;
    }

    setTimeSlotsLoading(true);
    const selectedService = services.find(s => s.id === selectedServiceIdForSlots);
    if (!selectedService) {
      setAvailableTimeSlots([]);
      setTimeSlotsLoading(false);
      form.setValue("time", "");
      return;
    }

    const serviceDuration = selectedService.durationMinutes;
    const dayOfWeekIndex = getDay(selectedDateForSlots);
    const dayName = dayIndexToName[dayOfWeekIndex];
    const dayAvailableData: DayAvailability | undefined = designerAvailability[dayName];
    const slots: string[] = [];

    // Filter out the current appointment if editing, to allow its own slot to be re-selected
    const appointmentsToCheck = isEditing && initialData
      ? existingAppointments.filter(apt => apt.id !== initialData.id)
      : existingAppointments;

    if (dayAvailableData && dayAvailableData.active) {
      const slotCheckIncrement = 15; 

      dayAvailableData.timeBlocks.forEach(block => {
        if (!block.startTime || !block.endTime) return;

        let [startH, startM] = block.startTime.split(':').map(Number);
        let [endH, endM] = block.endTime.split(':').map(Number);

        let currentIterationTime = set(selectedDateForSlots, { hours: startH, minutes: startM, seconds: 0, milliseconds: 0 });
        const blockEndTime = set(selectedDateForSlots, { hours: endH, minutes: endM, seconds: 0, milliseconds: 0 });

        while (currentIterationTime < blockEndTime) {
          const potentialAppointmentStart = new Date(currentIterationTime.getTime());
          const potentialAppointmentEnd = addMinutes(potentialAppointmentStart, serviceDuration);
          
          const isWithinBlock = potentialAppointmentEnd <= blockEndTime;

          if (isWithinBlock) {
            const conflict = appointmentsToCheck.find(existing =>
              fnsAreIntervalsOverlapping(
                { start: potentialAppointmentStart, end: potentialAppointmentEnd },
                { start: existing.startTime, end: existing.endTime },
                { inclusive: false } 
              )
            );

            if (!conflict) {
              slots.push(format(potentialAppointmentStart, "HH:mm"));
            }
          }
          currentIterationTime = addMinutes(currentIterationTime, slotCheckIncrement);
           if (slots.length > 200) break; // Safety break
        }
      });
    }

    const uniqueSortedSlots = Array.from(new Set(slots)).sort((a, b) => a.localeCompare(b));
    setAvailableTimeSlots(uniqueSortedSlots);

    const currentTimeValue = form.getValues("time");
    if (!uniqueSortedSlots.includes(currentTimeValue)) {
      if (isEditing && initialData && format(new Date(initialData.startTime), "yyyy-MM-dd") === format(selectedDateForSlots, "yyyy-MM-dd") && initialData.serviceId === selectedServiceIdForSlots) {
        // If editing and current selected date/service match initial, try to preserve initial time if still valid
        const initialTimeFormatted = format(new Date(initialData.startTime), "HH:mm");
        if (uniqueSortedSlots.includes(initialTimeFormatted)) {
          form.setValue("time", initialTimeFormatted, { shouldValidate: true });
        } else {
          form.setValue("time", "", { shouldValidate: true });
        }
      } else {
         form.setValue("time", "", { shouldValidate: true });
      }
    }
    
    setTimeSlotsLoading(false);

  }, [selectedDateForSlots, selectedServiceIdForSlots, designerAvailability, existingAppointments, services, form, isEditing, initialData]);


  const onSubmit = async (data: AppointmentFormValues) => {
    if (!designerProfile) {
      toast({ title: "Erro", description: "Designer não autenticado.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    const selectedUnifiedClient = unifiedClients.find(c => c.id === data.clientId);
    const selectedService = services.find(s => s.id === data.serviceId);

    if (!selectedUnifiedClient || !selectedService) {
      toast({ title: "Erro", description: "Cliente ou serviço inválido.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    const clientDetails = selectedUnifiedClient.originalData;
    const clientName = selectedUnifiedClient.isLoginClient ? (clientDetails as UserProfile).displayName || "N/A" : (clientDetails as ManualClient).name;
    const clientEmail = selectedUnifiedClient.isLoginClient ? (clientDetails as UserProfile).email : (clientDetails as ManualClient).email;
    const clientPhone = selectedUnifiedClient.isLoginClient ? (clientDetails as UserProfile).phoneNumber || "N/A" : (clientDetails as ManualClient).phone;


    const [hours, minutes] = data.time.split(':').map(Number);
    const appointmentDate = new Date(data.date);
    const proposedStartTime = set(appointmentDate, { hours, minutes, seconds: 0, milliseconds: 0 });
    const proposedEndTime = addMinutes(proposedStartTime, selectedService.durationMinutes);

    // Availability and conflict checks (re-validated on submit)
    if (designerAvailability) {
      const dayOfWeekIndex = getDay(proposedStartTime);
      const dayName = dayIndexToName[dayOfWeekIndex];
      const dayAvailableData = designerAvailability[dayName];

      if (!dayAvailableData || !dayAvailableData.active || dayAvailableData.timeBlocks.length === 0) {
        toast({ title: "Horário Indisponível", description: `Designer não trabalha neste dia (${format(proposedStartTime, "EEEE", { locale: ptBR })}).`, variant: "destructive" });
        setIsSubmitting(false);
        return;
      }

      const proposedStartTimeString = format(proposedStartTime, "HH:mm");
      const proposedEndTimeString = format(proposedEndTime, "HH:mm");

      const isWithinABlock = dayAvailableData.timeBlocks.some(block =>
        block.startTime && block.endTime &&
        proposedStartTimeString >= block.startTime && proposedEndTimeString <= block.endTime
      );

      if (!isWithinABlock) {
        toast({ title: "Horário Indisponível", description: "O horário selecionado está fora dos blocos de atendimento do designer.", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }
    } else {
      toast({ title: "Erro", description: "Disponibilidade do designer não carregada.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }
    
    const appointmentsToCheckForConflict = isEditing && initialData
      ? existingAppointments.filter(apt => apt.id !== initialData.id)
      : existingAppointments;

    const conflict = appointmentsToCheckForConflict.find(existing =>
      fnsAreIntervalsOverlapping(
        { start: proposedStartTime, end: proposedEndTime },
        { start: existing.startTime, end: existing.endTime },
        { inclusive: false }
      )
    );

    if (conflict) {
        toast({ title: "Conflito de Horário", description: `Já existe um agendamento para ${format(conflict.startTime, "HH:mm", {locale: ptBR})} - ${format(conflict.endTime, "HH:mm", {locale: ptBR})} neste dia.`, variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    let status: AppointmentStatus;
    let confirmedByClient: boolean;
    let confirmedByDesigner: boolean;

    if (isEditing && initialData) {
      status = initialData.status;
      confirmedByClient = initialData.confirmedByClient;
      confirmedByDesigner = initialData.confirmedByDesigner;
    } else {
      status = "Pendente";
      confirmedByClient = false;
      confirmedByDesigner = false;
    }

    const appointmentPayloadBase = {
      clientId: selectedUnifiedClient.id,
      clientName: clientName,
      clientEmail: clientEmail || null,
      clientPhone: clientPhone,
      designerId: designerProfile.uid,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDurationMinutes: selectedService.durationMinutes,
      startTime: Timestamp.fromDate(proposedStartTime),
      endTime: Timestamp.fromDate(proposedEndTime),
      status: status,
      confirmedByClient: confirmedByClient,
      confirmedByDesigner: confirmedByDesigner,
      notes: data.notes || "",
      updatedAt: serverTimestamp() as Timestamp,
    };

    try {
      if (isEditing && initialData?.id) {
        const appointmentDocRef = doc(db, "appointments", initialData.id);
        await updateDoc(appointmentDocRef, {
          ...appointmentPayloadBase,
          createdAt: initialData.createdAt ? Timestamp.fromDate(new Date(initialData.createdAt)) : serverTimestamp(),
        });
        toast({ title: "Sucesso!", description: "Agendamento atualizado com sucesso." });
      } else {
        const newAppointment = {
          ...appointmentPayloadBase,
          createdAt: serverTimestamp() as Timestamp,
        };
        await addDoc(collection(db, "appointments"), newAppointment);
        toast({ title: "Sucesso!", description: "Agendamento criado com status Pendente." });
        form.reset({ clientId: "", serviceId: "", date: undefined, time: "", notes: ""});
      }
      router.push("/appointments");
    } catch (error) {
      console.error(`Error ${isEditing ? "updating" : "creating"} appointment:`, error);
      toast({
        title: "Erro",
        description: `Não foi possível ${isEditing ? "atualizar" : "criar"} o agendamento.`,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoadingPrimaryData = authLoading || loginClientsLoading || manualClientsLoading || servicesLoading || availabilityLoading || existingAppointmentsLoading;

  return {
    form,
    clients: unifiedClients,
    services,
    isLoading: isLoadingPrimaryData, 
    isSubmitting,
    onSubmit,
    isEditing,
    isDayDisabled,
    clientsLoading: loginClientsLoading || manualClientsLoading,
    servicesLoading,
    availabilityLoading,
    existingAppointmentsLoading,
    availableTimeSlots,
    timeSlotsLoading,
  };
}
