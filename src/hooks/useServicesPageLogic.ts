
// src/hooks/useServicesPageLogic.ts
"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { collection, query, where, onSnapshot, DocumentData, QuerySnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Service } from '@/lib/types';
import { useToast } from './use-toast';

export function useServicesPageLogic() {
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && userProfile && userProfile.role !== 'designer') {
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userProfile || userProfile.role !== 'designer') {
      setServicesLoading(false); 
      if(!authLoading && (!userProfile || userProfile.role !== 'designer')){
         setServices([]); 
      }
      return;
    }

    setServicesLoading(true);
    const servicesCollectionRef = collection(db, "services");
    const q = query(servicesCollectionRef, where("designerId", "==", userProfile.uid));

    const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const fetchedServices: Service[] = [];
      querySnapshot.forEach((doc) => {
        fetchedServices.push({ id: doc.id, ...doc.data() } as Service);
      });
      setServices(fetchedServices.sort((a,b) => (a.name || "").localeCompare(b.name || "")));
      setServicesLoading(false);
    }, (error) => {
      console.error("Error fetching services: ", error);
      toast({
        title: "Erro ao buscar serviços",
        description: "Não foi possível carregar a lista de serviços. Tente novamente mais tarde.",
        variant: "destructive",
      });
      setServicesLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, toast]);
  
  const deleteService = useCallback(async (serviceId: string) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para excluir serviços.", variant: "destructive" });
      return;
    }
    try {
      const serviceDocRef = doc(db, "services", serviceId);
      // Optionally, first check if the service actually belongs to this designer, though the query already filters.
      // const docSnap = await getDoc(serviceDocRef);
      // if (docSnap.exists() && docSnap.data().designerId === userProfile.uid) {
      // } else { throw new Error("Service not found or permission denied"); }
      await deleteDoc(serviceDocRef);
      toast({
        title: "Serviço Excluído",
        description: "O serviço foi excluído com sucesso.",
      });
      // The onSnapshot listener will automatically update the services list
    } catch (error) {
      console.error("Error deleting service: ", error);
      toast({
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o serviço. Verifique se ele não está associado a agendamentos.", // Consider checking for associations if needed
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const overallLoading = authLoading || servicesLoading;

  return { userProfile, loading: overallLoading, services, deleteService };
}
