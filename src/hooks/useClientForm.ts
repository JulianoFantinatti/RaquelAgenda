
// src/hooks/useClientForm.ts
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import type { Client, UserProfile } from "@/lib/types";
import { useRouter } from "next/navigation";

const clientFormSchema = z.object({
  name: z.string().min(2, "Nome do cliente é obrigatório (mín. 2 caracteres)."),
  phone: z.string().min(10, "Telefone é obrigatório (mín. 10 caracteres)."),
  email: z.string().email("Formato de email inválido.").optional().or(z.literal('')),
  notes: z.string().optional().or(z.literal('')),
  cpf: z.string().optional().or(z.literal('')).refine(val => {
    if (!val || val.trim() === '') return true;
    return val.length === 14;
  }, { message: "CPF inválido." }),
  address: z.object({
    zipCode: z.string().optional().or(z.literal('')).refine(val => {
      if (!val || val.trim() === '') return true;
      return val.length === 9;
    }, { message: "CEP inválido." }),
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

export type ClientFormSubmitValues = z.infer<typeof clientFormSchema>;

interface UseClientFormProps {
  initialData?: Client | UserProfile | null;
  isLoginClient?: boolean;
}

export function useClientForm({ initialData, isLoginClient = false }: UseClientFormProps = {}) {
  const { userProfile: designerProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!initialData;

  const form = useForm<ClientFormSubmitValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      notes: "",
      cpf: "",
      address: {
        zipCode: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "",
      },
      socialMedia: {
        instagram: "",
        facebook: "",
        tiktok: ""
      }
    },
  });

  useEffect(() => {
    if (initialData) {
      const data = initialData as any;
      form.reset({
        name: data.displayName || data.name || "",
        phone: data.phoneNumber || data.phone || "",
        email: data.email || "",
        notes: data.notes || "",
        cpf: data.cpf || "",
        address: data.address || {},
        socialMedia: data.socialMedia || {},
      });
    } else {
      form.reset({
        name: "", phone: "", email: "", notes: "", cpf: "",
        address: { zipCode: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: "" },
        socialMedia: { instagram: "", facebook: "", tiktok: "" }
      });
    }
  }, [initialData, form]);

  const onSubmit = async (data: ClientFormSubmitValues) => {
    if (!designerProfile || designerProfile.role !== 'designer') {
      toast({ title: "Erro de Autenticação", description: "Apenas designers podem gerenciar clientes.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    try {
      if (isEditing && initialData) {
        const commonPayload: { [key: string]: any } = {
          updatedAt: serverTimestamp(),
          notes: data.notes || null,
          cpf: data.cpf || null,
          address: data.address || null,
          socialMedia: data.socialMedia || null,
        };

        if (isLoginClient) {
          const profile = initialData as UserProfile;
          const userDocRef = doc(db, "users", profile.uid);
          const userUpdatePayload = {
            ...commonPayload,
            displayName: data.name,
            phoneNumber: data.phone,
          };
          await updateDoc(userDocRef, userUpdatePayload);
          toast({ title: "Sucesso!", description: "Perfil do cliente atualizado." });
        } else {
          const client = initialData as Client;
          const clientDocRef = doc(db, "clients", client.id);
          const clientUpdatePayload = {
            ...commonPayload,
            name: data.name,
            phone: data.phone,
            email: data.email || null,
          };
          await updateDoc(clientDocRef, clientUpdatePayload);
          toast({ title: "Sucesso!", description: "Cliente manual atualizado." });
        }
      } else {
        // Adding a new manual Client (no login)
        const newClientPayload = {
          name: data.name,
          phone: data.phone,
          email: data.email || null,
          notes: data.notes || null,
          cpf: data.cpf || null,
          address: data.address || null,
          socialMedia: data.socialMedia || null,
          designerId: designerProfile.uid,
          createdAt: serverTimestamp() as Timestamp,
          updatedAt: serverTimestamp() as Timestamp,
        };
        await addDoc(collection(db, "clients"), newClientPayload);
        toast({ title: "Sucesso!", description: "Cliente manual adicionado." });
        form.reset();
      }
      router.push("/clients");
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} client:`, error);
      toast({
        title: `Erro ao ${isEditing ? 'Salvar' : 'Adicionar'} Cliente`,
        description: `Não foi possível salvar os dados do cliente. Tente novamente.`,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    isSubmitting,
    onSubmit,
    isEditing,
  };
}
