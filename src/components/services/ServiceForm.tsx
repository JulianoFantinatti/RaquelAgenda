
// src/components/services/ServiceForm.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useServiceForm, type ServiceFormValues } from "@/hooks/useServiceForm"; // Import type
import { Loader2, PlusCircle, Save } from "lucide-react";
import type { Service } from "@/lib/types";

interface ServiceFormProps {
  initialData?: Service | null; 
}

export function ServiceForm({ initialData }: ServiceFormProps) {
  const { form, isSubmitting, onSubmit, isEditing } = useServiceForm({ initialData });

  const durationMinutes = form.watch("durationMinutes");
  const displayHours = Math.floor(durationMinutes / 60);
  const displayMinutesRem = durationMinutes % 60;

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl text-center">{isEditing ? "Editar Serviço" : "Detalhes do Serviço"}</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit as (data: ServiceFormValues) => Promise<void>)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Serviço</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Design de Sobrancelhas" {...field} disabled={isSubmitting}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Descreva o serviço em detalhes..." {...field} className="resize-none" disabled={isSubmitting}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço (R$)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="R$ 50,00" {...field} step="0.01" disabled={isSubmitting}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duração (minutos)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="30" {...field} step="5" disabled={isSubmitting}/>
                    </FormControl>
                    {durationMinutes > 0 && !form.formState.errors.durationMinutes && (
                        <p className="text-xs text-muted-foreground pt-1">
                        {displayHours > 0 && `${displayHours} hora${displayHours > 1 ? 's' : ''}`}
                        {displayHours > 0 && displayMinutesRem > 0 && " e "}
                        {displayMinutesRem > 0 && `${displayMinutesRem} minuto${displayMinutesRem > 1 ? 's' : ''}`}
                        {displayHours === 0 && displayMinutesRem === 0 && "0 minutos"}
                        </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Salvando Alterações..." : "Adicionando Serviço..."}
                </>
              ) : isEditing ? (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Alterações
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar Serviço
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

