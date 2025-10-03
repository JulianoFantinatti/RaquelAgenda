
// src/hooks/useNewServicePageLogic.ts
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function useNewServicePageLogic() {
  const { userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userProfile && userProfile.role !== 'designer') {
      router.replace(userProfile.role === 'client' ? '/my-appointments' : '/login');
    }
  }, [userProfile, loading, router]);

  return { userProfile, loading };
}
