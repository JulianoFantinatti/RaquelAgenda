
// src/hooks/useServiceForm.ts
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import type { Service } from "@/lib/types";
import { useRouter } from "next/navigation";

const serviceFormSchema = z.object({
  name: z.string().min(3, "Nome do serviço é obrigatório (mín. 3 caracteres)."),
  description: z.string().min(10, "Descrição é obrigatória (mín. 10 caracteres)."),
  price: z.coerce.number().min(0, "Preço deve ser positivo.").transform(val => parseFloat(val.toFixed(2))),
  durationMinutes: z.coerce.number().int().min(5, "Duração deve ser no mínimo 5 minutos.").transform(val => Number(val)),
});

export type ServiceFormValues = z.infer<typeof serviceFormSchema>;

interface UseServiceFormProps {
  initialData?: Service | null;
}

export function useServiceForm({ initialData }: UseServiceFormProps = {}) {
  const { userProfile: designerProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!initialData;

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      durationMinutes: 30,
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        description: initialData.description,
        price: initialData.price,
        durationMinutes: initialData.durationMinutes,
      });
    } else {
        form.reset({ 
            name: "",
            description: "",
            price: 0,
            durationMinutes: 30,
        });
    }
  }, [initialData, form]);

  const onSubmit = async (data: ServiceFormValues) => {
    if (!designerProfile) {
      toast({ title: "Erro de Autenticação", description: "Designer não autenticado.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    const servicePayload: Partial<Service> & { designerId: string; updatedAt: Timestamp; name: string; description: string; price: number; durationMinutes: number; createdAt?: Timestamp} = {
      name: data.name,
      description: data.description,
      price: data.price,
      durationMinutes: data.durationMinutes,
      designerId: designerProfile.uid,
      updatedAt: serverTimestamp() as Timestamp,
    };

    try {
      if (isEditing && initialData?.id) {
        const serviceDocRef = doc(db, "services", initialData.id);
        await updateDoc(serviceDocRef, servicePayload);
        toast({
          title: "Sucesso!",
          description: "Serviço atualizado com sucesso.",
        });
      } else {
        servicePayload.createdAt = serverTimestamp() as Timestamp;
        await addDoc(collection(db, "services"), servicePayload as Service);
        toast({
          title: "Sucesso!",
          description: "Serviço adicionado com sucesso.",
        });
      }
      form.reset(); 
      router.push("/services");
    } catch (error) {
      console.error(`Error ${isEditing ? 'updating' : 'creating'} service:`, error);
      toast({
        title: `Erro ao ${isEditing ? 'Atualizar' : 'Adicionar'} Serviço`,
        description: `Não foi possível ${isEditing ? 'atualizar' : 'adicionar'} o serviço. Tente novamente.`,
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

