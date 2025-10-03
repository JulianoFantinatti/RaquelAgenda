// src/hooks/useGoogleAuth.ts
"use client";

import { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signInWithRedirect, type User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useToast } from './use-toast';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/lib/types';
import { useIsMobile } from './use-mobile';

export function useGoogleAuth() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const isMobile = useIsMobile();

  const handleAuthError = (error: any) => {
    console.error("Google sign-in error:", error);
    
    if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      return; // Do not show a toast for user-initiated cancellations.
    }
    
    let description = "Não foi possível fazer login com o Google. Tente novamente.";
    if (error.code === 'auth/unauthorized-domain') {
      description = "O domínio do seu aplicativo não está autorizado no Firebase. Adicione-o nas configurações de autenticação do seu projeto.";
    }
    
    toast({
      title: "Erro de Login",
      description: description,
      variant: "destructive",
    });
  };

  const signInWithGoogle = async () => {
    // Disable the button if we don't know the device type yet to prevent wrong flow.
    if (isMobile === undefined) return;

    setLoading(true);
    const provider = new GoogleAuthProvider();

    if (isMobile) {
      // On mobile, use redirect. The result is handled globally by AuthProvider.
      await signInWithRedirect(auth, provider).catch(handleAuthError);
      // No 'finally' block here because the page will navigate away.
    } else {
      // On desktop, use popup. This flow is self-contained.
      try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);

        if (!docSnap.exists()) {
          await setDoc(userDocRef, {
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            role: 'client',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          toast({
            title: "Conta Criada!",
            description: "Bem-vindo(a)! Sua conta foi criada com sucesso.",
          });
        } else {
           toast({
            title: "Login bem-sucedido!",
            description: "Bem-vindo(a) de volta!",
          });
        }
        router.push('/');
      } catch (error) {
        handleAuthError(error);
      } finally {
        setLoading(false);
      }
    }
  };

  // The hook's loading state should consider its own async operations and the mobile check.
  const isHookLoading = loading || isMobile === undefined;

  return { loading: isHookLoading, signInWithGoogle };
}
