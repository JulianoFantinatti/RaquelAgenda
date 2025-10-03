
// src/hooks/useUserProfileForm.ts
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { updateProfile as updateFirebaseProfile } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";

const profileSchema = z.object({
  displayName: z.string().min(2, "Nome deve ter no mínimo 2 caracteres."),
  email: z.string().email("Email inválido."),
  photoURL: z.string().url({ message: "URL da foto de perfil inválida." }).optional().or(z.literal('')),
  phoneNumber: z.string().optional().or(z.literal('')).refine(val => {
    if (!val || val.trim() === '') return true; // Optional is fine
    const cleaned = val.replace(/\D/g, '');
    return cleaned.length === 10 || cleaned.length === 11;
  }, { message: "Telefone deve ter 10 ou 11 dígitos." }),
  cpf: z.string().optional().or(z.literal('')).refine(val => {
      if (!val || val.trim() === '') return true;
      return val.length === 14; // 'XXX.XXX.XXX-XX'
  }, { message: "CPF inválido." }),
  address: z.object({
      zipCode: z.string().optional().or(z.literal('')).refine(val => {
          if (!val || val.trim() === '') return true;
          return val.length === 9; // 'XXXXX-XXX'
      }, { message: "CEP inválido."}),
      street: z.string().optional().or(z.literal('')),
      number: z.string().optional().or(z.literal('')),
      complement: z.string().optional().or(z.literal('')),
      neighborhood: z.string().optional().or(z.literal('')),
      city: z.string().optional().or(z.literal('')),
      state: z.string().optional().or(z.literal('')),
  }).optional(),
  socialMedia: z.object({
      instagram: z.string().optional().or(z.literal('')),
      facebook: z.string().optional().or(z.literal('')),
      tiktok: z.string().optional().or(z.literal('')),
  }).optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export function useUserProfileForm() {
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: "",
      email: "",
      photoURL: "",
      phoneNumber: "",
      cpf: "",
      address: {
        zipCode: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "",
      },
      socialMedia: {
        instagram: "",
        facebook: "",
        tiktok: "",
      }
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset({
        displayName: userProfile.displayName || "",
        email: userProfile.email || "",
        photoURL: userProfile.photoURL || "",
        phoneNumber: userProfile.phoneNumber || "",
        cpf: userProfile.cpf || "",
        address: userProfile.address || {},
        socialMedia: userProfile.socialMedia || {},
      });
    }
  }, [userProfile, form]);

  const onSubmit = async (data: ProfileFormValues) => {
    if (!currentUser || !userProfile) {
      toast({ title: "Erro", description: "Usuário não autenticado.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const authUpdates: { displayName?: string; photoURL?: string } = {};
      const firestoreUpdates: { [key: string]: any } = {};
      const dirtyFields = form.formState.dirtyFields;

      if (dirtyFields.displayName) {
        authUpdates.displayName = data.displayName;
        firestoreUpdates.displayName = data.displayName;
      }

      if (dirtyFields.photoURL) {
        authUpdates.photoURL = data.photoURL;
        firestoreUpdates.photoURL = data.photoURL || null;
      }

      if (dirtyFields.phoneNumber) firestoreUpdates.phoneNumber = data.phoneNumber || null;
      if (dirtyFields.cpf) firestoreUpdates.cpf = data.cpf || null;
      if (dirtyFields.address) firestoreUpdates.address = data.address || null;
      if (dirtyFields.socialMedia) firestoreUpdates.socialMedia = data.socialMedia || null;

      // Update Firebase Auth if there are changes
      if (Object.keys(authUpdates).length > 0) {
        await updateFirebaseProfile(currentUser, authUpdates);
      }
      
      // Update Firestore document if there are changes
      if (Object.keys(firestoreUpdates).length > 0) {
        const userDocRef = doc(db, "users", currentUser.uid);
        await updateDoc(userDocRef, {
            ...firestoreUpdates,
            updatedAt: serverTimestamp(),
        });
      }
      
      toast({ title: "Sucesso!", description: "Perfil atualizado." });
      form.reset(data); // This makes the form "not dirty" after a successful save

    } catch (error) {
      console.error("Profile update error:", error);
      toast({ title: "Erro", description: "Não foi possível atualizar o perfil.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const getInitials = (name: string | null | undefined, email?: string | null | undefined) => {
    if (!name && !email) return 'U';
    if (!name) return email?.[0]?.toUpperCase() || 'U';
    
    const names = name.split(' ');
    if (names.length > 1 && names[0] && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    if (names[0]) {
     return names[0].substring(0, 2).toUpperCase();
    }
    return email?.[0]?.toUpperCase() || 'U';
  };

  return {
    form,
    authLoading,
    isSubmitting,
    userProfile,
    onSubmit,
    getInitials,
  };
}
