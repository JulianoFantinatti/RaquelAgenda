
// src/app/(app)/services/page.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle, Scissors, Edit3 } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ServicesPageSkeleton } from "@/components/skeletons/ServicesPageSkeleton"; 
import { useServicesPageLogic } from "@/hooks/useServicesPageLogic";
import { ServiceListItem } from "@/components/services/ServiceListItem";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilitySettingsForm } from "@/components/settings/AvailabilitySettingsForm";
import { AvailabilityDisplay } from "@/components/settings/AvailabilityDisplay"; // New component
import { useAuth } from "@/contexts/AuthContext";


export default function ServicesPage() {
  const { userProfile, loading: authLoading, services, deleteService } = useServicesPageLogic();
  const { currentUser } = useAuth(); // Get currentUser for userId
  const [isEditingAvailability, setIsEditingAvailability] = useState(false);

  const loading = authLoading; // Simplified as useServicesPageLogic already handles combined loading

  if (loading || (!userProfile && loading)) { 
    return <ServicesPageSkeleton />;
  }
  
  if (!userProfile || userProfile.role !== 'designer') {
    // This case should ideally be handled by ProtectedAppLayout or useServicesPageLogic's redirect
    // but as a fallback:
    return <ServicesPageSkeleton />; 
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Serviços e Disponibilidade</h1>
        <p className="text-muted-foreground">Gerencie seus serviços e configure seus horários de atendimento.</p>
      </div>

      <Tabs defaultValue="services" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex mb-6">
          <TabsTrigger value="services">Lista de Serviços</TabsTrigger>
          <TabsTrigger value="availability">Minha Disponibilidade</TabsTrigger>
        </TabsList>

        <TabsContent value="services">
          <div className="flex justify-end mb-6">
            <Button asChild>
              <Link href="/services/new">
                <PlusCircle className="mr-2 h-5 w-5" /> Adicionar Novo Serviço
              </Link>
            </Button>
          </div>

          {services.length === 0 ? (
            <EmptyState
              icon={<Scissors className="mx-auto h-16 w-16" />}
              title="Nenhum serviço cadastrado"
              description="Adicione os serviços que você oferece para facilitar os agendamentos."
              actionButton={
                <Button asChild variant="secondary">
                  <Link href="/services/new">
                    <PlusCircle className="mr-2 h-4 w-4" /> Adicionar Serviço
                  </Link>
                </Button>
              }
              cardClassName="border-muted-foreground/20"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <ServiceListItem key={service.id} service={service} onDelete={deleteService} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="availability">
          {currentUser && (
            <>
              {!isEditingAvailability ? (
                <div className="space-y-4">
                  <AvailabilityDisplay userId={currentUser.uid} />
                  <div className="flex justify-end">
                    <Button onClick={() => setIsEditingAvailability(true)}>
                      <Edit3 className="mr-2 h-4 w-4" /> Editar Disponibilidade
                    </Button>
                  </div>
                </div>
              ) : (
                <AvailabilitySettingsForm
                  onSaveSuccess={() => setIsEditingAvailability(false)}
                  onCancel={() => setIsEditingAvailability(false)}
                />
              )}
            </>
          )}
          {!currentUser && <p>Carregando informações do usuário...</p>}
        </TabsContent>
      </Tabs>
    </div>
  );
}

