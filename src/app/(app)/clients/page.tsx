
// src/app/(app)/clients/page.tsx
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { PlusCircle, UserCheck, Users, UserX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ClientsPageSkeleton } from "@/components/skeletons/ClientsPageSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ClientListItem } from "@/components/clients/ClientListItem";
import { LoginClientListItem } from "@/components/clients/LoginClientListItem"; // New import
import { useClients } from "@/hooks/useClients"; 
import { Separator } from "@/components/ui/separator";


export default function ClientsPage() {
  const { userProfile, loading: authHookLoading } = useAuth();
  const router = useRouter();
  const { 
    loginUserClients, 
    loadingLoginUserClients, 
    manualClients, 
    loadingManualClients, 
    deleteManualClient,
    deleteLoginUserClient, 
    authLoading: clientsHookAuthLoading 
  } = useClients(); 

  const overallLoading = authHookLoading || clientsHookAuthLoading || loadingLoginUserClients || loadingManualClients;

  useEffect(() => {
    if (!authHookLoading && userProfile && userProfile.role !== 'designer') {
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authHookLoading, router]);

  if (overallLoading) {
    return <ClientsPageSkeleton />;
  }

  if (!userProfile && !authHookLoading) { 
    router.replace('/login');
    return <ClientsPageSkeleton />;
  }
  
  if (userProfile && userProfile.role !== 'designer') {
    return <ClientsPageSkeleton />; 
  }

  const noClientsExist = loginUserClients.length === 0 && manualClients.length === 0;

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary-foreground">Gerenciar Clientes</h1>
          <p className="text-muted-foreground">Visualize clientes com acesso e adicione/gerencie clientes manuais.</p>
        </div>
        <Button asChild>
          <Link href="/clients/new">
            <PlusCircle className="mr-2 h-5 w-5" /> Adicionar Cliente Manual
          </Link>
        </Button>
      </div>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center"><Users className="mr-2 h-6 w-6 text-primary"/> Lista de Clientes</CardTitle>
          <CardDescription>Clientes com acesso ao sistema e clientes adicionados manualmente por você.</CardDescription>
        </CardHeader>
        <CardContent>
          {noClientsExist ? (
            <EmptyState
              icon={<Users className="mx-auto h-16 w-16" />}
              title="Nenhum cliente para exibir"
              description="Seus clientes cadastrados no sistema e os adicionados manualmente aparecerão aqui."
              actionButton={
                <Button asChild variant="secondary" size="lg">
                  <Link href="/clients/new"> 
                    <PlusCircle className="mr-2 h-5 w-5" /> Adicionar Cliente Manual
                  </Link>
                </Button>
              }
              cardClassName="border-2 border-dashed border-muted-foreground/30 bg-muted/20 shadow-none"
              contentClassName="py-8"
            />
          ) : (
            <div className="space-y-8">
              {loginUserClients.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-primary-foreground mb-3 flex items-center">
                    <UserCheck className="mr-2 h-5 w-5 text-primary" />
                    Clientes com Acesso ao Sistema
                  </h2>
                  <ul className="space-y-3">
                    {loginUserClients.map((client) => (
                      <LoginClientListItem 
                        key={client.uid} 
                        client={client} 
                        onDelete={deleteLoginUserClient} 
                      />
                    ))}
                  </ul>
                </div>
              )}

              {loginUserClients.length > 0 && manualClients.length > 0 && (
                <Separator className="my-6" />
              )}

              {manualClients.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold text-primary-foreground mb-3 flex items-center">
                    <UserX className="mr-2 h-5 w-5 text-accent-foreground" />
                    Clientes Adicionados Manualmente
                  </h2>
                  <ul className="space-y-4">
                    {manualClients.map((client) => (
                      <ClientListItem key={client.id} client={client} onDelete={deleteManualClient} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

