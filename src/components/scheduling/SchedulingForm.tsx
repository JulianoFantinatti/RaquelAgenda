// src/components/scheduling/SchedulingForm.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSchedulingForm } from "@/hooks/useSchedulingForm";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Check, Loader2, X } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export function SchedulingForm() {
  const {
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
  } = useSchedulingForm();

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const selectedDate = form.watch("date");
  const selectedService = form.watch("serviceId");

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl text-center">Detalhes do Agendamento</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Serviço</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("time", "", { shouldValidate: true });
                    }}
                    value={field.value || undefined}
                    disabled={servicesLoading || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={servicesLoading ? "Carregando serviços..." : "Selecione um serviço"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {services.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          {service.name} - R$ {service.price.toFixed(2)} ({service.durationMinutes} min)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data</FormLabel>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                          disabled={availabilityLoading || isSubmitting || servicesLoading}
                        >
                          {field.value ? (
                            format(field.value, "PPP", { locale: ptBR })
                          ) : (
                            <span>{availabilityLoading ? "Buscando disponibilidade..." : "Escolha uma data"}</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          field.onChange(date);
                          form.setValue("time", "", { shouldValidate: true });
                          setIsCalendarOpen(false);
                        }}
                        disabled={(date) =>
                          (date < new Date(new Date().setDate(new Date().getDate() - 1))) ||
                          isDayDisabled(date) ||
                          isSubmitting
                        }
                        initialFocus
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="time"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Horário</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || undefined}
                    disabled={isSubmitting || timeSlotsLoading || !selectedDate || !selectedService}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            timeSlotsLoading ? "Carregando horários..." :
                            (!selectedDate || !selectedService) ? "Selecione data e serviço" :
                            availableTimeSlots.length === 0 ? "Nenhum horário disponível" :
                            "Escolha um horário"
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableTimeSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!timeSlotsLoading && selectedDate && selectedService && availableTimeSlots.length === 0 && (
                    <FormDescription className="text-destructive">
                      Nenhum horário encontrado para esta data e serviço. Por favor, tente outra data.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observações (Opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Alguma observação importante para o seu atendimento?"
                      className="resize-none"
                      {...field}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-6">
            <Button type="button" variant="outline" className="w-full sm:w-auto" disabled={isSubmitting} asChild>
              <Link href="/client-dashboard">
                <X className="mr-2 h-4 w-4" />
                Cancelar
              </Link>
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={isLoading || isSubmitting || timeSlotsLoading}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Agendando...
                </>
              ) : isLoading || timeSlotsLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Carregando...
                </>
              ) : (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Confirmar Agendamento
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
