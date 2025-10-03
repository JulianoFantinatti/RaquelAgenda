
// src/hooks/useHomePageLogic.ts
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function useHomePageLogic() {
  const { currentUser, userProfile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (currentUser && userProfile) {
        if (userProfile.role === 'designer' || userProfile.role === 'admin') {
          router.replace('/dashboard');
        } else if (userProfile.role === 'client') {
          router.replace('/client-dashboard');
        } else {
          // Fallback if role is somehow not set or unexpected
          router.replace('/login');
        }
      } else {
        router.replace('/login');
      }
    }
  }, [currentUser, userProfile, loading, router]);

  return { loading };
}

