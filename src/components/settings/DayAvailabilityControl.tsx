// src/components/settings/DayAvailabilityControl.tsx
"use client";

import type { UseFormReturn } from "react-hook-form";
import { useFieldArray } from "react-hook-form";
import { FormField, FormControl, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle, XCircle } from "lucide-react";
import type { AvailabilityFormValues } from "@/hooks/useAvailabilitySettings";
import type { TimeBlock, WeeklyAvailability } from "@/lib/types";

interface DayAvailabilityControlProps {
  day: { key: keyof WeeklyAvailability; label: string };
  form: UseFormReturn<AvailabilityFormValues>;
  isSubmitting: boolean;
  defaultTimeBlock: TimeBlock;
}

export function DayAvailabilityControl({ day, form, isSubmitting, defaultTimeBlock }: DayAvailabilityControlProps) {
  const dayPathPrefix = `weeklyAvailability.${day.key}` as const;
  const isActive = form.watch(`${dayPathPrefix}.active`);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: `${dayPathPrefix}.timeBlocks`,
  });

  return (
    <div className="space-y-4 p-4 border rounded-md bg-muted/20 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-primary-foreground">{day.label}</h3>
        <FormField
          control={form.control}
          name={`${dayPathPrefix}.active`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    if (checked && fields.length === 0) {
                      append(defaultTimeBlock, { shouldFocus: false });
                    }
                  }}
                  disabled={isSubmitting}
                />
              </FormControl>
              <FormLabel className="font-normal text-base cursor-pointer">
                Disponível
              </FormLabel>
            </FormItem>
          )}
        />
      </div>
      {form.formState.errors.weeklyAvailability?.[day.key]?.active && (
        <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.active?.message}</FormMessage>
      )}
      
      {isActive && (
        <div className="space-y-4 pl-2 border-l-2 border-primary/30">
          {fields.map((item, index) => (
            <div key={item.id} className="space-y-3 p-3 bg-background/50 rounded-md shadow">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 items-end">
                <FormField
                  control={form.control}
                  name={`${dayPathPrefix}.timeBlocks.${index}.startTime`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Início Bloco {index + 1}</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} disabled={!isActive || isSubmitting} className="w-full"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`${dayPathPrefix}.timeBlocks.${index}.endTime`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fim Bloco {index + 1}</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} disabled={!isActive || isSubmitting} className="w-full"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.root && (
                 <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.root?.message}</FormMessage>
              )}
              {form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.startTime && (
                 <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.startTime?.message}</FormMessage>
              )}
              {form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.endTime && (
                 <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.[index]?.endTime?.message}</FormMessage>
              )}
              
              {fields.length > 0 && ( // Show remove button only if there are blocks
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  disabled={isSubmitting}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive flex items-center gap-1 px-2"
                >
                  <XCircle className="h-4 w-4" /> Remover Bloco
                </Button>
              )}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append(defaultTimeBlock)}
            disabled={!isActive || isSubmitting}
            className="mt-2 flex items-center gap-1"
          >
            <PlusCircle className="h-4 w-4" /> Adicionar Bloco de Horário
          </Button>
          {/* Error for the array of blocks itself (e.g., overlap or if active and empty) */}
          {form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.root && (
            <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.root?.message}</FormMessage>
          )}
           {/* General message for timeBlocks array if active and no specific block error (e.g., "must contain at least 1 item") */}
           {typeof form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.message === 'string' && (
             <FormMessage>{form.formState.errors.weeklyAvailability?.[day.key]?.timeBlocks?.message}</FormMessage>
           )}
        </div>
      )}
    </div>
  );
}
