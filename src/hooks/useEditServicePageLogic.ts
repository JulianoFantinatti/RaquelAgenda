
// src/hooks/useEditServicePageLogic.ts
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Service } from '@/lib/types';
import { useToast } from './use-toast';

export function useEditServicePageLogic(serviceId?: string) {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [serviceData, setServiceData] = useState<Service | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'designer') {
      toast({ title: "Acesso Negado", description: "Você não tem permissão para editar serviços.", variant: "destructive" });
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authLoading, router, toast]);

  useEffect(() => {
    if (authLoading || !userProfile || userProfile.role !== 'designer' || !serviceId) {
      if(!serviceId && !authLoading && userProfile?.role === 'designer'){
        toast({ title: "Erro", description: "ID do serviço não fornecido.", variant: "destructive" });
        router.push('/services');
      }
      setDataLoading(false);
      return;
    }

    const fetchService = async () => {
      setDataLoading(true);
      try {
        const serviceDocRef = doc(db, "services", serviceId);
        const serviceDocSnap = await getDoc(serviceDocRef);

        if (serviceDocSnap.exists()) {
          const fetchedService = { id: serviceDocSnap.id, ...serviceDocSnap.data() } as Service;
          // Ensure the service belongs to the current designer
          if (fetchedService.designerId === userProfile.uid) {
            setServiceData(fetchedService);
          } else {
            toast({ title: "Acesso Negado", description: "Este serviço não pertence a você.", variant: "destructive" });
            setServiceData(null);
            router.push('/services');
          }
        } else {
          toast({ title: "Não Encontrado", description: "Serviço não encontrado.", variant: "destructive" });
          setServiceData(null);
          router.push('/services');
        }
      } catch (error) {
        console.error("Error fetching service:", error);
        toast({ title: "Erro ao Carregar", description: "Não foi possível carregar os dados do serviço.", variant: "destructive" });
        setServiceData(null);
         router.push('/services');
      } finally {
        setDataLoading(false);
      }
    };

    fetchService();
  }, [serviceId, userProfile, authLoading, router, toast]);
  
  const loading = authLoading || dataLoading;

  return { userProfile, loading, serviceData };
}

