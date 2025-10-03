// src/hooks/useSchedulePageLogic.ts
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from './use-toast';

export function useSchedulePageLogic() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== 'client')) {
      toast({
        title: "Acesso Negado",
        description: "Apenas clientes podem agendar horários.",
        variant: "destructive",
      });
      router.replace(userProfile?.role === 'designer' ? '/dashboard' : '/login');
    }
  }, [userProfile, loading, router, toast]);

  return { userProfile, loading };
}
