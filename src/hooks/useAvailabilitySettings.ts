
// src/hooks/useAvailabilitySettings.ts
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import type { WeeklyAvailability, DayAvailability, TimeBlock } from "@/lib/types";

const timeStringSchema = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Formato HH:MM inválido");

const timeBlockSchema = z.object({
  startTime: timeStringSchema,
  endTime: timeStringSchema,
}).refine(data => {
    if (!data.startTime || !data.endTime) return true; // Allow empty strings to be caught by required validation if needed
    return data.startTime < data.endTime;
  }, {
  message: "Início deve ser antes do fim",
  path: ["endTime"], // Apply error to endTime field for better UX
});


const dayAvailabilitySchema = z.object({
  active: z.boolean(),
  timeBlocks: z.array(timeBlockSchema)
    .refine(blocks => {
      if (blocks.length <= 1) return true;
      const sortedBlocks = [...blocks].sort((a, b) => a.startTime.localeCompare(b.startTime));
      for (let i = 0; i < sortedBlocks.length - 1; i++) {
        if (sortedBlocks[i].endTime > sortedBlocks[i+1].startTime) {
          return false; 
        }
      }
      return true;
    }, {
      message: "Horários não podem se sobrepor.",
      path: ["root"], // Error on the array itself
    })
});

const availabilityFormSchema = z.object({
  weeklyAvailability: z.object({
    sunday: dayAvailabilitySchema,
    monday: dayAvailabilitySchema,
    tuesday: dayAvailabilitySchema,
    wednesday: dayAvailabilitySchema,
    thursday: dayAvailabilitySchema,
    friday: dayAvailabilitySchema,
    saturday: dayAvailabilitySchema,
  })
}).refine(data => {
  for (const dayKey in data.weeklyAvailability) {
    const day = data.weeklyAvailability[dayKey as keyof WeeklyAvailability];
    if (day.active && day.timeBlocks.length === 0) {
      return false;
    }
    // Also check if any time block within an active day is invalid (start >= end)
    // This is partially handled by timeBlockSchema, but refine on dayAvailabilitySchema for active days is more robust.
    if (day.active) {
      for (const block of day.timeBlocks) {
        if (block.startTime && block.endTime && block.startTime >= block.endTime) return false;
         if (!block.startTime || !block.endTime) return false; // Ensure blocks are filled if day is active
      }
    }
  }
  return true;
}, { 
  message: "Dias ativos devem ter pelo menos um bloco de horário válido (com início e fim preenchidos, e início antes do fim).",
  path: ["weeklyAvailability", "root"] // General error message for the whole weeklyAvailability object
});


export type AvailabilityFormValues = z.infer<typeof availabilityFormSchema>;

const defaultTimeBlock: TimeBlock = { startTime: "09:00", endTime: "17:00" };

const defaultDayAvailability: DayAvailability = {
  active: false,
  timeBlocks: [JSON.parse(JSON.stringify(defaultTimeBlock))], 
};

export const defaultWeeklyAvailability: WeeklyAvailability = {
  sunday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)) },
  monday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)), active: true },
  tuesday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)), active: true },
  wednesday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)), active: true },
  thursday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)), active: true },
  friday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)), active: true },
  saturday: { ...JSON.parse(JSON.stringify(defaultDayAvailability)) },
};

interface UseAvailabilitySettingsOptions {
  onSaveSuccessCallback?: () => void;
}

export function useAvailabilitySettings({ onSaveSuccessCallback }: UseAvailabilitySettingsOptions = {}) {
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const form = useForm<AvailabilityFormValues>({
    resolver: zodResolver(availabilityFormSchema),
    defaultValues: {
      weeklyAvailability: JSON.parse(JSON.stringify(defaultWeeklyAvailability)) 
    },
     shouldFocusError: true,
  });

  useEffect(() => {
    const loadAvailability = async () => {
      if (currentUser && !authLoading) {
        setDataLoading(true);
        const userDocRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const userData = docSnap.data();
          let loadedAvailability = userData.weeklyAvailability as WeeklyAvailability | undefined;
          
          if (loadedAvailability) {
            const days = Object.keys(defaultWeeklyAvailability) as Array<keyof WeeklyAvailability>;
            days.forEach(dayKey => {
              if (!loadedAvailability![dayKey]) { 
                loadedAvailability![dayKey] = JSON.parse(JSON.stringify(defaultWeeklyAvailability[dayKey]));
              } else {
                if (!Array.isArray(loadedAvailability![dayKey].timeBlocks)) {
                  loadedAvailability![dayKey].timeBlocks = [JSON.parse(JSON.stringify(defaultTimeBlock))];
                }
                if (loadedAvailability![dayKey].active && loadedAvailability![dayKey].timeBlocks.length === 0) {
                  loadedAvailability![dayKey].timeBlocks = [JSON.parse(JSON.stringify(defaultTimeBlock))];
                }
                 // Ensure existing blocks have both startTime and endTime
                loadedAvailability![dayKey].timeBlocks = loadedAvailability![dayKey].timeBlocks.map(block => ({
                  startTime: block.startTime || "",
                  endTime: block.endTime || "",
                }));
              }
            });
            form.reset({ weeklyAvailability: loadedAvailability });
          } else {
            form.reset({ weeklyAvailability: JSON.parse(JSON.stringify(defaultWeeklyAvailability)) });
          }
        } else {
           form.reset({ weeklyAvailability: JSON.parse(JSON.stringify(defaultWeeklyAvailability)) });
        }
        setDataLoading(false);
      } else if (!currentUser && !authLoading) {
        setDataLoading(false);
      }
    };
    loadAvailability();
  }, [currentUser, authLoading, form]);
  
  const onSubmit = async (data: AvailabilityFormValues) => {
    if (!currentUser) {
      toast({ title: "Erro", description: "Usuário não autenticado.", variant: "destructive" });
      return;
    }

    const processedAvailability: WeeklyAvailability = JSON.parse(JSON.stringify(data.weeklyAvailability));
    for (const dayKey in processedAvailability) {
        const day = processedAvailability[dayKey as keyof WeeklyAvailability];
        if (day.active) {
            day.timeBlocks = day.timeBlocks.filter(
                block => block.startTime && block.endTime && block.startTime < block.endTime
            );
            if (day.timeBlocks.length === 0) {
              form.setError(`weeklyAvailability.${dayKey as keyof WeeklyAvailability}.timeBlocks.root` as any, { // any for path due to RHF limitations with Zod refine on array root
                type: "manual",
                message: "Este dia está ativo e precisa de pelo menos um bloco de horário válido."
              });
              toast({ title: "Erro de Validação", description: `Dia ${dayKey.charAt(0).toUpperCase() + dayKey.slice(1)} está ativo mas não possui horários válidos.`, variant: "destructive" });
              setIsSubmitting(false);
              return;
            }
        } else {
            day.timeBlocks = [];
        }
    }

    setIsSubmitting(true);
    try {
      const userDocRef = doc(db, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        weeklyAvailability: processedAvailability,
      });
      toast({ title: "Sucesso!", description: "Disponibilidade atualizada." });
      onSaveSuccessCallback?.();
    } catch (error) {
      console.error("Error updating availability:", error);
      toast({ title: "Erro", description: "Não foi possível atualizar a disponibilidade.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = authLoading || dataLoading;

  return {
    form,
    isSubmitting,
    isLoading,
    onSubmit,
  };
}

