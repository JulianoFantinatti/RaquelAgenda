
// src/components/settings/AvailabilitySettingsForm.tsx
"use client";

import { useAvailabilitySettings } from "@/hooks/useAvailabilitySettings";
import { Form } from "@/components/ui/form"; // Removed unused FormControl, FormField, FormItem, FormLabel, FormMessage
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, X } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import type { TimeBlock } from "@/lib/types";
import { DayAvailabilityControl } from "./DayAvailabilityControl"; 

const daysOfWeek = [
  { key: "sunday" as const, label: "Domingo" },
  { key: "monday" as const, label: "Segunda-feira" },
  { key: "tuesday" as const, label: "Terça-feira" },
  { key: "wednesday" as const, label: "Quarta-feira" },
  { key: "thursday" as const, label: "Quinta-feira" },
  { key: "friday" as const, label: "Sexta-feira" },
  { key: "saturday" as const, label: "Sábado" },
];

export const defaultNewTimeBlock: TimeBlock = { startTime: "09:00", endTime: "17:00" };

interface AvailabilitySettingsFormProps {
  onSaveSuccess: () => void;
  onCancel: () => void;
}

export function AvailabilitySettingsForm({ onSaveSuccess, onCancel }: AvailabilitySettingsFormProps) {
  const { form, isSubmitting, isLoading, onSubmit } = useAvailabilitySettings({ onSaveSuccessCallback: onSaveSuccess });


  if (isLoading) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4 mt-1" />
        </CardHeader>
        <CardContent className="space-y-6">
          {daysOfWeek.map((day) => (
            <div key={day.key} className="space-y-3 p-4 border rounded-md">
              <Skeleton className="h-5 w-1/4 mb-2" />
              <div className="flex items-center space-x-2 mb-3">
                <Skeleton className="h-5 w-5" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                 <Skeleton className="h-8 w-24 ml-auto" />
              </div>
            </div>
          ))}
        </CardContent>
        <CardFooter className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 flex-1" />
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Editar Disponibilidade Semanal</CardTitle>
        <CardDescription>
          Marque os dias, adicione blocos de horários e defina os horários em que você está disponível para atendimentos.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-8">
            {daysOfWeek.map((day) => (
              <DayAvailabilityControl
                key={day.key}
                day={day}
                form={form}
                isSubmitting={isSubmitting}
                defaultTimeBlock={defaultNewTimeBlock}
              />
            ))}
             {form.formState.errors.weeklyAvailability?.root && (
                <p className="text-sm font-medium text-destructive text-center pt-4">{form.formState.errors.weeklyAvailability.root.message}</p>
             )}
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-3 pt-6">
            <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto" disabled={isSubmitting}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit" className="w-full sm:w-auto sm:ml-auto" disabled={isSubmitting || isLoading}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Disponibilidade
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

