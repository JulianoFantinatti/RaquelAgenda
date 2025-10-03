// src/components/clients/ClientForm.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription as PageCardDescription } from "@/components/ui/card";
import { useClientForm, type ClientFormSubmitValues } from "@/hooks/useClientForm";
import { Loader2, PlusCircle, Save, Search, X } from "lucide-react";
import type { Client, UserProfile } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCEP, formatCPF, formatPhoneNumber } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Label } from "../ui/label";
import Link from "next/link";

interface ClientFormProps {
  initialData?: Client | UserProfile | null;
  isLoginClient?: boolean;
}

export function ClientForm({ initialData, isLoginClient }: ClientFormProps) {
  const { form, isSubmitting, onSubmit, isEditing } = useClientForm({ initialData, isLoginClient });
  const { toast } = useToast();
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  const formTitle = isEditing
    ? (isLoginClient ? "Editar Perfil do Cliente" : "Editar Cliente Manual")
    : "Adicionar Novo Cliente Manual";

  const formDescriptionText = isEditing
    ? "Modifique os dados do cliente abaixo."
    : "Clientes adicionados aqui não terão acesso de login.";

  const emailFieldDisabled = isSubmitting || (isLoginClient && isEditing);
  const emailLabel = isLoginClient && isEditing ? "Email (Não editável)" : "Email (Opcional)";

  const fetchAddressByCEP = async () => {
    const cep = form.getValues("address.zipCode")?.replace(/\D/g, "");
    if (!cep || cep.length !== 8) {
      toast({ title: "CEP inválido", description: "Por favor, insira um CEP válido com 8 dígitos.", variant: "destructive" });
      return;
    }
    setIsFetchingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!response.ok) throw new Error("Falha na busca do CEP.");
      const data = await response.json();
      if (data.erro) {
        toast({ title: "CEP não encontrado", description: "O CEP inserido não foi encontrado.", variant: "destructive" });
      } else {
        form.setValue("address.street", data.logradouro, { shouldValidate: true, shouldDirty: true });
        form.setValue("address.neighborhood", data.bairro, { shouldValidate: true, shouldDirty: true });
        form.setValue("address.city", data.localidade, { shouldValidate: true, shouldDirty: true });
        form.setValue("address.state", data.uf, { shouldValidate: true, shouldDirty: true });
        toast({ title: "Endereço encontrado!", description: "Os campos de endereço foram preenchidos." });
      }
    } catch (error) {
      console.error("CEP fetch error:", error);
      toast({ title: "Erro na busca", description: "Não foi possível buscar o endereço pelo CEP.", variant: "destructive" });
    } finally {
      setIsFetchingCep(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl text-center">{formTitle}</CardTitle>
        <PageCardDescription className="text-center">
          {formDescriptionText}
        </PageCardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit as (data: ClientFormSubmitValues) => Promise<void>)}>
          <CardContent>
            <Tabs defaultValue="info" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="info">Informações</TabsTrigger>
                    <TabsTrigger value="address">Endereço</TabsTrigger>
                    <TabsTrigger value="social-media">Redes Sociais</TabsTrigger>
                </TabsList>

                <TabsContent value="info" className="space-y-6 pt-6">
                    <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Nome Completo</FormLabel>
                        <FormControl>
                            <Input placeholder="Ex: Maria Silva" {...field} disabled={isSubmitting}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Telefone / WhatsApp</FormLabel>
                        <FormControl>
                            <Input placeholder="(XX) XXXXX-XXXX" {...field} disabled={isSubmitting} onChange={(e) => {
                            field.onChange(formatPhoneNumber(e.target.value));
                            }}/>
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="cpf"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>CPF</FormLabel>
                        <FormControl>
                            <Input
                            id="cpf"
                            placeholder="000.000.000-00"
                            {...field}
                            onChange={(e) => field.onChange(formatCPF(e.target.value))}
                            disabled={isSubmitting}
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>{emailLabel}</FormLabel>
                        <FormControl>
                            <Input
                            type="email"
                            placeholder="email@exemplo.com"
                            {...field}
                            disabled={emailFieldDisabled}
                            className={emailFieldDisabled ? "bg-muted/50 cursor-not-allowed" : ""}
                            />
                        </FormControl>
                        {(isLoginClient && isEditing) && <FormDescription className="text-xs">O email de clientes com login não pode ser alterado aqui.</FormDescription>}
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
                            placeholder="Alguma observação sobre este cliente?"
                            {...field} value={field.value ?? ""} 
                            className="resize-none"
                            disabled={isSubmitting}
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </TabsContent>

                <TabsContent value="address" className="space-y-4 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="zipCode">CEP</Label>
                        <div className="flex items-center gap-2">
                        <Input
                            id="zipCode"
                            placeholder="00000-000"
                            {...form.register("address.zipCode")}
                            onChange={(e) => form.setValue("address.zipCode", formatCEP(e.target.value), { shouldValidate: true, shouldDirty: true })}
                            disabled={isSubmitting}
                        />
                        <Button type="button" size="icon" onClick={fetchAddressByCEP} disabled={isFetchingCep || isSubmitting}>
                            {isFetchingCep ? <Loader2 className="animate-spin"/> : <Search />}
                            <span className="sr-only">Buscar CEP</span>
                        </Button>
                        </div>
                        {form.formState.errors.address?.zipCode && <p className="text-sm text-destructive">{form.formState.errors.address.zipCode.message}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2 space-y-2">
                        <Label htmlFor="street">Rua</Label>
                        <Input id="street" placeholder="Rua das Flores" {...form.register("address.street")} disabled={isSubmitting} />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="number">Número</Label>
                        <Input id="number" placeholder="123" {...form.register("address.number")} disabled={isSubmitting} />
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                        <Label htmlFor="complement">Complemento</Label>
                        <Input id="complement" placeholder="Apto 4B" {...form.register("address.complement")} disabled={isSubmitting} />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="neighborhood">Bairro</Label>
                        <Input id="neighborhood" placeholder="Centro" {...form.register("address.neighborhood")} disabled={isSubmitting} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2 space-y-2">
                        <Label htmlFor="city">Cidade</Label>
                        <Input id="city" placeholder="São Paulo" {...form.register("address.city")} disabled={isSubmitting} />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="state">Estado</Label>
                        <Input id="state" placeholder="SP" {...form.register("address.state")} disabled={isSubmitting} />
                        </div>
                    </div>
                </TabsContent>
                <TabsContent value="social-media" className="space-y-4 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="instagram">Instagram</Label>
                        <Input id="instagram" placeholder="@seuusuario" {...form.register("socialMedia.instagram")} disabled={isSubmitting} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="facebook">Facebook</Label>
                        <Input id="facebook" placeholder="facebook.com/seu.usuario" {...form.register("socialMedia.facebook")} disabled={isSubmitting} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tiktok">TikTok</Label>
                        <Input id="tiktok" placeholder="@seu.tiktok" {...form.register("socialMedia.tiktok")} disabled={isSubmitting} />
                    </div>
                </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-6">
            <Button type="button" variant="outline" className="w-full sm:w-auto" asChild disabled={isSubmitting}>
              <Link href="/clients">
                <X className="mr-2 h-4 w-4" />
                Cancelar
              </Link>
            </Button>
            <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting || (isEditing && !form.formState.isDirty) }>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Salvando..." : "Adicionando..."}
                </>
              ) : isEditing ? (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Salvar Alterações
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar Cliente Manual
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
