
// src/hooks/useNewAppointmentPageLogic.ts
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function useNewAppointmentPageLogic() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userProfile && userProfile.role !== 'designer') {
      // Se não for designer, redireciona para a página apropriada ou login
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, loading, router]);

  return { userProfile, loading };
}
