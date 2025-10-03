
// src/app/(app)/profile/page.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProfilePageSkeleton } from "@/components/skeletons/ProfilePageSkeleton";
import { useUserProfileForm, type ProfileFormValues } from "@/hooks/useUserProfileForm";
import { Camera, Loader2, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCPF, formatPhoneNumber, formatCEP } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const {
    form,
    authLoading,
    isSubmitting,
    userProfile,
    onSubmit,
    getInitials,
  } = useUserProfileForm();
  
  const { toast } = useToast();
  const [isFetchingCep, setIsFetchingCep] = useState(false);

  if (authLoading || !userProfile) {
    return <ProfilePageSkeleton />;
  }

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
  
  const photoUrlFromForm = form.watch("photoURL");

  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-2xl mx-auto shadow-lg">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardHeader className="items-center text-center">
            <Dialog>
              <DialogTrigger asChild>
                <div className="relative group cursor-pointer mb-4">
                  <Avatar className="w-24 h-24 text-3xl border-2 border-primary">
                    <AvatarImage src={photoUrlFromForm || undefined} alt={userProfile.displayName || "User avatar"} />
                    <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                      {getInitials(userProfile.displayName, userProfile.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-8 h-8 text-white" />
                  </div>
                </div>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Alterar Foto de Perfil</DialogTitle>
                  <DialogDescription>
                    Cole a URL de uma nova imagem para seu perfil. A alteração será salva quando você clicar em "Salvar Alterações" no final da página.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-4">
                  <Label htmlFor="photoURL">URL da Foto de Perfil</Label>
                  <div className="relative">
                    <Camera className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="photoURL" 
                      {...form.register("photoURL")} 
                      placeholder="https://exemplo.com/sua-foto.png" 
                      className="pl-8"
                    />
                  </div>
                  {form.formState.errors.photoURL && (
                    <p className="text-sm text-destructive">{form.formState.errors.photoURL.message}</p>
                  )}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">
                      Fechar
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <CardTitle className="text-2xl font-headline">{userProfile.displayName || "Meu Perfil"}</CardTitle>
            <CardDescription>{userProfile.email} ({userProfile.role})</CardDescription>
          </CardHeader>
        
          <CardContent>
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="info">Informações</TabsTrigger>
                <TabsTrigger value="address">Endereço</TabsTrigger>
                <TabsTrigger value="social-media">Redes Sociais</TabsTrigger>
              </TabsList>

              <TabsContent value="info" className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Nome</Label>
                  <Input id="displayName" {...form.register("displayName")} disabled={isSubmitting} />
                  {form.formState.errors.displayName && (
                    <p className="text-sm text-destructive">{form.formState.errors.displayName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" {...form.register("email")} disabled={true} aria-readonly={true} className="bg-muted/50 cursor-not-allowed"/>
                  <p className="text-xs text-muted-foreground">O email não pode ser alterado através deste formulário.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Telefone</Label>
                  <Input
                    id="phoneNumber"
                    placeholder="(XX) XXXXX-XXXX"
                    disabled={isSubmitting}
                    {...form.register("phoneNumber")}
                    onChange={(e) => {
                      const { value } = e.target;
                      form.setValue("phoneNumber", formatPhoneNumber(value), { shouldValidate: true, shouldDirty: true });
                    }}
                  />
                  {form.formState.errors.phoneNumber && (
                    <p className="text-sm text-destructive">{form.formState.errors.phoneNumber.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    placeholder="000.000.000-00"
                    {...form.register("cpf")}
                    onChange={(e) => {
                      const { value } = e.target;
                      form.setValue("cpf", formatCPF(value), { shouldValidate: true, shouldDirty: true });
                    }}
                    disabled={isSubmitting}
                  />
                  {form.formState.errors.cpf && <p className="text-sm text-destructive">{form.formState.errors.cpf.message}</p>}
                </div>
              </TabsContent>

              <TabsContent value="address" className="space-y-4 pt-6">
                  <div className="space-y-2">
                    <Label htmlFor="zipCode">CEP</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="zipCode"
                        placeholder="00000-000"
                        {...form.register("address.zipCode")}
                        onChange={(e) => {
                          const { value } = e.target;
                          form.setValue("address.zipCode", formatCEP(value), { shouldValidate: true, shouldDirty: true });
                        }}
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
          <CardFooter>
            <Button type="submit" disabled={isSubmitting || !form.formState.isDirty} className="ml-auto">
              {isSubmitting ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
