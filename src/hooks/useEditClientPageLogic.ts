
// src/hooks/useEditClientPageLogic.ts
"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation'; // Added useParams
import { useAuth } from '@/contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Client, UserProfile } from '@/lib/types';
import { useToast } from './use-toast';

export function useEditClientPageLogic() {
  const { userProfile: designerProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams(); // Use useParams to get clientId from URL
  const clientId = typeof params.clientId === 'string' ? params.clientId : undefined;
  
  const { toast } = useToast();
  const [clientData, setClientData] = useState<Client | UserProfile | null>(null);
  const [isLoginClient, setIsLoginClient] = useState<boolean>(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && designerProfile && designerProfile.role !== 'designer') {
      toast({ title: "Acesso Negado", description: "Você não tem permissão para editar clientes.", variant: "destructive" });
      router.replace('/dashboard');
    }
  }, [designerProfile, authLoading, router, toast]);

  useEffect(() => {
    if (authLoading || !designerProfile || designerProfile.role !== 'designer') {
      setDataLoading(false);
      return;
    }
    if (!clientId) {
      toast({ title: "Erro", description: "ID do cliente não fornecido.", variant: "destructive" });
      router.push('/clients');
      setDataLoading(false);
      return;
    }

    const fetchClient = async () => {
      setDataLoading(true);
      try {
        // Try fetching from 'users' collection first (login-enabled client)
        const userDocRef = doc(db, "users", clientId);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const fetchedUser = { uid: userDocSnap.id, ...userDocSnap.data() } as UserProfile;
          if (fetchedUser.role === 'client') { // Ensure it's a client role
            setClientData(fetchedUser);
            setIsLoginClient(true);
          } else {
            // This case should be rare if routing is correct, but as a fallback
            toast({ title: "Erro", description: "Este ID de usuário não pertence a um cliente.", variant: "destructive" });
            router.push('/clients');
            setClientData(null);
          }
        } else {
          // If not found in 'users', try 'clients' collection (manual client)
          const clientDocRef = doc(db, "clients", clientId);
          const clientDocSnap = await getDoc(clientDocRef);
          if (clientDocSnap.exists()) {
            const fetchedClient = { id: clientDocSnap.id, ...clientDocSnap.data() } as Client;
            if (fetchedClient.designerId === designerProfile.uid) {
              setClientData(fetchedClient);
              setIsLoginClient(false);
            } else {
              toast({ title: "Acesso Negado", description: "Este cliente não pertence a você.", variant: "destructive" });
              router.push('/clients');
              setClientData(null);
            }
          } else {
            toast({ title: "Não Encontrado", description: "Cliente não encontrado.", variant: "destructive" });
            router.push('/clients');
            setClientData(null);
          }
        }
      } catch (error) {
        console.error("Error fetching client:", error);
        toast({ title: "Erro ao Carregar", description: "Não foi possível carregar os dados do cliente.", variant: "destructive" });
        router.push('/clients');
        setClientData(null);
      } finally {
        setDataLoading(false);
      }
    };

    fetchClient();
  }, [clientId, designerProfile, authLoading, router, toast]);
  
  const loading = authLoading || dataLoading;

  return { designerProfile, loading, clientData, isLoginClient };
}
