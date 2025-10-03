// src/contexts/AuthContext.tsx

"use client";

import type { User as FirebaseUser } from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getRedirectResult, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isDesigner: boolean;
  isClient: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true); // Single loading state for the entire auth process
  const { toast } = useToast();

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    const initializeAuth = async () => {
      // Step 1: Process any pending redirect result from Google Sign-In.
      // This must complete before setting up the main auth state listener to avoid race conditions.
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          // A user has just signed in or registered via redirect.
          const user = result.user;
          const userDocRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userDocRef);

          if (!docSnap.exists()) {
            // This is a new user, so create their profile document immediately.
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
          }
        }
      } catch (error: any) {
        console.error("Google redirect result error:", error);
        if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') {
          toast({
            title: "Erro de Login",
            description: "Não foi possível completar o login com o Google. Tente novamente.",
            variant: "destructive",
          });
        }
      }

      // Step 2: Now that any redirect has been handled, set up the main listener
      // that will react to all future auth state changes.
      const authUnsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          // User is signed in. Listen for their profile data.
          const profileUnsubscribe = onSnapshot(doc(db, "users", user.uid), 
            (docSnap) => {
              setCurrentUser(user);
              if (docSnap.exists()) {
                setUserProfile({ uid: user.uid, ...docSnap.data() } as UserProfile);
              } else {
                setUserProfile(null);
                console.error(`User ${user.uid} authenticated but has no Firestore profile.`);
              }
              setLoading(false); // Auth process is complete
            },
            (error) => {
              console.error("Profile snapshot error:", error);
              setCurrentUser(null);
              setUserProfile(null);
              setLoading(false);
            }
          );
          return () => profileUnsubscribe();
        } else {
          // No user is signed in.
          setCurrentUser(null);
          setUserProfile(null);
          setLoading(false); // Auth process is complete
        }
      });
      
      return authUnsubscribe;
    };

    initializeAuth().then(unsub => {
      if (unsub) {
        unsubscribe = unsub;
      }
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [toast]);

  const isDesigner = userProfile?.role === 'designer';
  const isClient = userProfile?.role === 'client';

  const value = {
    currentUser,
    userProfile,
    loading,
    isDesigner,
    isClient,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
