// src/hooks/useClients.ts
"use client";

import { useState, useEffect, useCallback } from 'react';
import { collection, query, where, onSnapshot, QuerySnapshot, DocumentData, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Client, UserProfile } from "@/lib/types";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from './use-toast';

export function useClients() {
  const { userProfile, loading: authHookLoading } = useAuth(); // Renamed to avoid conflict
  const { toast } = useToast();
  
  const [loginUserClients, setLoginUserClients] = useState<UserProfile[]>([]);
  const [loadingLoginUserClients, setLoadingLoginUserClients] = useState(true);
  
  const [manualClients, setManualClients] = useState<Client[]>([]);
  const [loadingManualClients, setLoadingManualClients] = useState(true);

  // Fetch login-enabled clients (users with role 'client')
  useEffect(() => {
    if (authHookLoading) {
      setLoadingLoginUserClients(true);
      return;
    }
    setLoadingLoginUserClients(true);
    const qUsers = query(collection(db, "users"), where("role", "==", "client"));
    
    const unsubscribeUsers = onSnapshot(qUsers, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const usersData: UserProfile[] = [];
      querySnapshot.forEach((doc) => {
        usersData.push({ uid: doc.id, ...doc.data() } as UserProfile);
      });
      setLoginUserClients(usersData.sort((a, b) => (a.displayName || "").localeCompare(b.displayName || "")));
      setLoadingLoginUserClients(false);
    }, (error) => {
      console.error("Error fetching login user clients: ", error);
      toast({ title: "Erro", description: "Não foi possível carregar os clientes com acesso.", variant: "destructive" });
      setLoadingLoginUserClients(false);
    });

    return () => unsubscribeUsers();
  }, [authHookLoading, toast]);

  // Fetch manually added clients (from 'clients' collection, specific to the designer)
  useEffect(() => {
    if (authHookLoading) {
      setLoadingManualClients(true);
      return;
    }
    if (!userProfile || userProfile.role !== 'designer') {
      setManualClients([]);
      setLoadingManualClients(false);
      return;
    }

    setLoadingManualClients(true);
    const qManualClients = query(collection(db, "clients"), where("designerId", "==", userProfile.uid));
    
    const unsubscribeManualClients = onSnapshot(qManualClients, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const clientsData: Client[] = [];
      querySnapshot.forEach((doc) => {
        clientsData.push({ id: doc.id, ...doc.data() } as Client);
      });
      setManualClients(clientsData.sort((a, b) => (a.name || "").localeCompare(b.name || "")));
      setLoadingManualClients(false);
    }, (error) => {
      console.error("Error fetching manual clients: ", error);
      toast({ title: "Erro", description: "Não foi possível carregar os clientes manuais.", variant: "destructive" });
      setLoadingManualClients(false);
    });

    return () => unsubscribeManualClients();
  }, [userProfile, authHookLoading, toast]);

  const deleteManualClient = useCallback(async (clientId: string) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para excluir clientes manuais.", variant: "destructive" });
      return;
    }
    try {
      const clientDocRef = doc(db, "clients", clientId);
      await deleteDoc(clientDocRef);
      toast({
        title: "Cliente Manual Excluído",
        description: "O cliente manual foi excluído com sucesso.",
      });
    } catch (error) {
      console.error("Error deleting manual client: ", error);
      toast({
        title: "Erro ao Excluir",
        description: "Não foi possível excluir o cliente manual.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const deleteLoginUserClient = useCallback(async (userId: string) => {
    if (!userProfile || userProfile.role !== 'designer') {
      toast({ title: "Erro de Permissão", description: "Você não tem permissão para excluir perfis de clientes.", variant: "destructive" });
      return;
    }
    try {
      const userDocRef = doc(db, "users", userId);
      await deleteDoc(userDocRef);
      toast({
        title: "Perfil de Cliente Removido",
        description: "O perfil do cliente foi removido do sistema de agendamento. A conta de login do usuário não foi afetada.",
      });
    } catch (error) {
      console.error("Error deleting login user client profile: ", error);
      toast({
        title: "Erro ao Remover Perfil",
        description: "Não foi possível remover o perfil do cliente.",
        variant: "destructive",
      });
    }
  }, [userProfile, toast]);

  const clientsHookAuthLoading = authHookLoading; // Re-exporting with a more specific name if needed by consumer

  return { 
    loginUserClients, 
    loadingLoginUserClients, 
    manualClients, 
    loadingManualClients, 
    deleteManualClient,
    deleteLoginUserClient, 
    authLoading: clientsHookAuthLoading 
  };
}
