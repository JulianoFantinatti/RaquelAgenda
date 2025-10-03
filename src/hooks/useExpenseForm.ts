// src/hooks/useExpenseForm.ts
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, serverTimestamp, Timestamp } from "firebase/firestore";
import type { Expense, ExpenseFrequency, ExpenseType } from "@/lib/types";

const expenseFormSchema = z.object({
  name: z.string().min(2, "Nome da despesa é obrigatório."),
  amount: z.coerce.number().positive("O valor deve ser positivo."),
  date: z.date({ required_error: "Data é obrigatória." }),
  type: z.enum(['manual', 'recorrente'], { required_error: "Tipo é obrigatório." }),
  frequency: z.enum(['diario', 'semanal', 'mensal', 'anual']).optional(),
  notes: z.string().optional(),
}).refine(data => {
  if (data.type === 'recorrente' && !data.frequency) {
    return false;
  }
  return true;
}, {
  message: "Frequência é obrigatória para despesas recorrentes.",
  path: ["frequency"],
});

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

interface UseExpenseFormProps {
  initialData?: Expense | null;
  onSaveSuccessCallback?: () => void;
}

export function useExpenseForm({ initialData, onSaveSuccessCallback }: UseExpenseFormProps = {}) {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!initialData;

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      name: "",
      amount: 0,
      date: new Date(),
      type: "manual",
      notes: "",
    },
  });

  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        amount: initialData.amount,
        date: initialData.date,
        type: initialData.type,
        frequency: initialData.frequency,
        notes: initialData.notes || "",
      });
    }
  }, [initialData, form]);

  const onSubmit = async (data: ExpenseFormValues) => {
    if (!userProfile) {
      toast({ title: "Erro", description: "Usuário não autenticado.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    const payload = {
      designerId: userProfile.uid,
      name: data.name,
      amount: data.amount,
      date: Timestamp.fromDate(data.date),
      type: data.type as ExpenseType,
      frequency: data.type === 'recorrente' ? data.frequency as ExpenseFrequency : null,
      notes: data.notes || "",
      updatedAt: serverTimestamp() as Timestamp,
    };

    try {
      if (isEditing && initialData?.id) {
        const expenseDocRef = doc(db, "expenses", initialData.id);
        await updateDoc(expenseDocRef, payload);
        toast({ title: "Sucesso!", description: "Despesa atualizada." });
      } else {
        await addDoc(collection(db, "expenses"), {
          ...payload,
          createdAt: serverTimestamp() as Timestamp,
        });
        toast({ title: "Sucesso!", description: "Despesa adicionada." });
      }
      form.reset();
      onSaveSuccessCallback?.();
    } catch (error) {
      console.error("Error saving expense:", error);
      toast({ title: "Erro", description: "Não foi possível salvar a despesa.", variant: "destructive" });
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
