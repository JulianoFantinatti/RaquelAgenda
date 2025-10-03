// src/components/appointments/AppointmentForm.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppointmentForm, type UnifiedClientSelectItem } from "@/hooks/useAppointmentForm"; 
import type { Appointment } from "@/lib/types"; // Import Appointment type
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, Check, Loader2, User, Clock, Save, X } from "lucide-react"; 
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

interface AppointmentFormProps {
  initialData?: Appointment | null;
  isEditing?: boolean; // Explicitly pass if editing
}

export function AppointmentForm({ initialData, isEditing: explicitIsEditing }: AppointmentFormProps) {
  // Determine edit mode: if initialData is present OR explicitIsEditing is true
  const isEffectivelyEditing = !!initialData || !!explicitIsEditing;
  
  const {
    form,
    clients, 
    services,
    isLoading, 
    isSubmitting,
    onSubmit,
    isDayDisabled,
    clientsLoading,
    servicesLoading,
    availabilityLoading,
    existingAppointmentsLoading,
    availableTimeSlots,
    timeSlotsLoading,
    isEditing: hookIsEditing, // Get editing state from hook if needed for other logic
  } = useAppointmentForm({ initialData });
  
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const selectedDate = form.watch("date");
  const selectedService = form.watch("serviceId");

  const formTitle = isEffectivelyEditing ? "Editar Agendamento" : "Novo Agendamento";
  const submitButtonText = isEffectivelyEditing ? "Salvar Alterações" : "Criar Agendamento";
  const submittingButtonText = isEffectivelyEditing ? "Salvando..." : "Agendando...";

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl text-center">{formTitle}</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cliente</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value || undefined} // Ensure value is handled correctly
                    disabled={clientsLoading || isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={clientsLoading ? "Carregando clientes..." : "Selecione um cliente"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client: UnifiedClientSelectItem) => ( 
                        <SelectItem key={client.id} value={client.id}>
                          <div className="flex items-center">
                            {client.name}
                            {!client.isLoginClient && <User className="ml-2 h-3 w-3 text-muted-foreground" title="Cliente manual"/>}
                          </div>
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
              name="serviceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Serviço</FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      form.setValue("time", "", { shouldValidate: true }); // Reset time when service changes
                    }} 
                    value={field.value || undefined} // Ensure value is handled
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
                            <span>{availabilityLoading ? "Carregando disponibilidade..." : "Escolha uma data"}</span>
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
                            form.setValue("time", "", { shouldValidate: true }); // Reset time when date changes
                            setIsCalendarOpen(false); // Close popover on select
                        }}
                        disabled={(date) => 
                            (date < new Date(new Date().setDate(new Date().getDate() -1))) || 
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
                    value={field.value || undefined} // Ensure value is handled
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
                        Nenhum horário encontrado para esta data e serviço. Tente outra data/serviço ou verifique a disponibilidade do designer.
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
                      placeholder="Alguma observação sobre o agendamento ou cliente?"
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
                <Link href="/appointments">
                    <X className="mr-2 h-4 w-4" />
                    Cancelar
                </Link>
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={isLoading || isSubmitting || timeSlotsLoading}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {submittingButtonText}
                </>
              ) : isLoading || timeSlotsLoading ? (
                 <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Carregando dados...
                </>
              ) : (
                <>
                  {isEffectivelyEditing ? <Save className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}
                  {submitButtonText}
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
