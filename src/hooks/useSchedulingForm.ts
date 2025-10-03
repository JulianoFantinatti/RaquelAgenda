// src/hooks/useSchedulingForm.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp, onSnapshot, doc, limit } from "firebase/firestore";
import type { UserProfile, Service, Appointment, WeeklyAvailability, DayAvailability } from "@/lib/types";
import { useRouter } from "next/navigation";
import {
  format, getDay, set,
  addMinutes,
  areIntervalsOverlapping as fnsAreIntervalsOverlapping,
} from "date-fns";
import { toDate } from "date-fns-tz";
import { ptBR } from 'date-fns/locale';


const schedulingFormSchema = z.object({
  serviceId: z.string().min(1, "Serviço é obrigatório."),
  date: z.date({ required_error: "Data é obrigatória." }),
  time: z.string().min(1, "Horário é obrigatório."),
  notes: z.string().optional(),
});

type SchedulingFormValues = z.infer<typeof schedulingFormSchema>;

const dayIndexToName: (keyof WeeklyAvailability)[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const safeConvertToDateFromTimestamp = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0);
};

export function useSchedulingForm() {
  const { userProfile: clientProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [designer, setDesigner] = useState<UserProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [designerAvailability, setDesignerAvailability] = useState<WeeklyAvailability | null>(null);
  const [existingAppointments, setExistingAppointments] = useState<Appointment[]>([]);

  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [timeSlotsLoading, setTimeSlotsLoading] = useState(false);

  const [designerLoading, setDesignerLoading] = useState(true);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [existingAppointmentsLoading, setExistingAppointmentsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<SchedulingFormValues>({
    resolver: zodResolver(schedulingFormSchema),
    defaultValues: {
      serviceId: "",
      date: undefined,
      time: "",
      notes: "",
    },
  });

  // Fetch the designer
  useEffect(() => {
    setDesignerLoading(true);
    const designerQuery = query(collection(db, "users"), where("role", "==", "designer"), limit(1));
    const unsubscribe = onSnapshot(designerQuery, (snapshot) => {
      if (!snapshot.empty) {
        const designerData = snapshot.docs[0].data() as Omit<UserProfile, 'uid'>;
        const designerId = snapshot.docs[0].id;
        setDesigner({ uid: designerId, ...designerData });
      } else {
        toast({ title: "Erro", description: "Nenhum designer encontrado no sistema.", variant: "destructive" });
        setDesigner(null);
      }
      setDesignerLoading(false);
    }, (error) => {
      console.error("Error fetching designer:", error);
      toast({ title: "Erro", description: "Não foi possível carregar informações do designer.", variant: "destructive" });
      setDesignerLoading(false);
    });
    return () => unsubscribe();
  }, [toast]);
  

  // Fetch designer-specific data once designer is found
  useEffect(() => {
    if (!designer) {
      setServices([]);
      setDesignerAvailability(null);
      setExistingAppointments([]);
      return;
    }

    setServicesLoading(true);
    const servicesQuery = query(collection(db, "services"), where("designerId", "==", designer.uid));
    const unsubServices = onSnapshot(servicesQuery, (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)).sort((a,b) => a.name.localeCompare(b.name)));
      setServicesLoading(false);
    }, (err) => { console.error(err); setServicesLoading(false); });

    setAvailabilityLoading(true);
    const unsubAvailability = onSnapshot(doc(db, "users", designer.uid), (docSnap) => {
      if (docSnap.exists()) {
        setDesignerAvailability(docSnap.data().weeklyAvailability || null);
      }
      setAvailabilityLoading(false);
    }, (err) => { console.error(err); setAvailabilityLoading(false); });

    setExistingAppointmentsLoading(true);
    const appointmentsQuery = query(collection(db, "appointments"), where("designerId", "==", designer.uid));
    const unsubAppointments = onSnapshot(appointmentsQuery, (snapshot) => {
      setExistingAppointments(snapshot.docs.map(docSnap => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          startTime: safeConvertToDateFromTimestamp(data.startTime),
          endTime: safeConvertToDateFromTimestamp(data.endTime),
        } as Appointment;
      }));
      setExistingAppointmentsLoading(false);
    }, (err) => { console.error(err); setExistingAppointmentsLoading(false); });

    return () => {
      unsubServices();
      unsubAvailability();
      unsubAppointments();
    };
  }, [designer]);


  const selectedDateForSlots = form.watch("date");
  const selectedServiceIdForSlots = form.watch("serviceId");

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
      form.setValue("time", "");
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
            const conflict = existingAppointments.find(existing =>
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
        }
      });
    }

    const uniqueSortedSlots = Array.from(new Set(slots)).sort((a, b) => a.localeCompare(b));
    setAvailableTimeSlots(uniqueSortedSlots);
    if (!uniqueSortedSlots.includes(form.getValues("time"))) {
      form.setValue("time", "", { shouldValidate: true });
    }
    setTimeSlotsLoading(false);

  }, [selectedDateForSlots, selectedServiceIdForSlots, designerAvailability, existingAppointments, services, form]);

  const onSubmit = async (data: SchedulingFormValues) => {
    if (!clientProfile || !designer) {
      toast({ title: "Erro", description: "Cliente ou designer não encontrado.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    const selectedService = services.find(s => s.id === data.serviceId);
    if (!selectedService) {
      toast({ title: "Erro", description: "Serviço inválido.", variant: "destructive" });
      setIsSubmitting(false);
      return;
    }

    const [hours, minutes] = data.time.split(':').map(Number);
    const appointmentDate = new Date(data.date);
    const proposedStartTime = set(appointmentDate, { hours, minutes, seconds: 0, milliseconds: 0 });
    const proposedEndTime = addMinutes(proposedStartTime, selectedService.durationMinutes);
    
    // Final conflict check on submit
    const conflict = existingAppointments.find(existing =>
      fnsAreIntervalsOverlapping(
        { start: proposedStartTime, end: proposedEndTime },
        { start: existing.startTime, end: existing.endTime },
        { inclusive: false }
      )
    );

    if (conflict) {
        toast({ title: "Horário Indisponível", description: "Este horário foi agendado por outra pessoa. Por favor, escolha outro.", variant: "destructive" });
        setIsSubmitting(false);
        // Force re-fetching slots to get the latest availability
        setTimeSlotsLoading(true);
        const newAppointments = [...existingAppointments, {startTime: proposedStartTime, endTime: proposedEndTime} as Appointment];
        setExistingAppointments(newAppointments);
        setTimeout(() => setTimeSlotsLoading(false), 100); // Trigger re-calculation
        return;
    }

    const appointmentPayload = {
      clientId: clientProfile.uid,
      clientName: clientProfile.displayName,
      clientEmail: clientProfile.email,
      clientPhone: clientProfile.phoneNumber,
      designerId: designer.uid,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDurationMinutes: selectedService.durationMinutes,
      startTime: Timestamp.fromDate(proposedStartTime),
      endTime: Timestamp.fromDate(proposedEndTime),
      status: "Pendente" as const,
      confirmedByClient: false,
      confirmedByDesigner: false,
      notes: data.notes || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "appointments"), appointmentPayload);
      toast({ title: "Sucesso!", description: "Seu horário foi solicitado e está pendente de confirmação." });
      form.reset();
      router.push("/my-appointments");
    } catch (error) {
      console.error("Error creating appointment:", error);
      toast({ title: "Erro", description: "Não foi possível criar o agendamento.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const isLoading = authLoading || designerLoading || servicesLoading || availabilityLoading || existingAppointmentsLoading;

  return {
    form,
    services,
    isLoading,
    isSubmitting,
    onSubmit,
    isDayDisabled,
    servicesLoading,
    availabilityLoading,
    availableTimeSlots,
    timeSlotsLoading,
  };
}
