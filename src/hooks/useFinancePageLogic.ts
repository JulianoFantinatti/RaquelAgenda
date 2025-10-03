// src/hooks/useFinancePageLogic.ts
"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import { collection, query, where, onSnapshot, QuerySnapshot, DocumentData, orderBy, doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Appointment, Expense, Transaction } from "@/lib/types";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from './use-toast';
import { startOfMonth, endOfMonth } from 'date-fns';
import { toDate } from 'date-fns-tz';

const safeConvertToDate = (timestampField: any): Date => {
  if (timestampField && typeof timestampField.toDate === 'function') {
    return toDate(timestampField.toDate());
  }
  return new Date(0); 
};


export function useFinancePageLogic() {
  const { userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [income, setIncome] = useState<Appointment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomeLoading, setIncomeLoading] = useState(true);
  const [expensesLoading, setExpensesLoading] = useState(true);

  // Fetch completed appointments as income
  useEffect(() => {
    if (!userProfile || authLoading) {
        if (!authLoading) {
            setIncome([]);
            setIncomeLoading(false);
        }
        return;
    }

    setIncomeLoading(true);
    const appointmentsRef = collection(db, "appointments");
    const q = query(
      appointmentsRef,
      where("designerId", "==", userProfile.uid),
      where("status", "==", "Concluido")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const incomeData = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
        startTime: safeConvertToDate(docSnap.data().startTime),
      })) as Appointment[];
      setIncome(incomeData);
      setIncomeLoading(false);
    }, (error) => {
      console.error("Error fetching income (appointments): ", error);
      toast({ title: "Erro", description: "Não foi possível carregar as receitas.", variant: "destructive" });
      setIncomeLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, toast]);

  // Fetch expenses
  useEffect(() => {
     if (!userProfile || authLoading) {
        if (!authLoading) {
            setExpenses([]);
            setExpensesLoading(false);
        }
        return;
    }

    setExpensesLoading(true);
    const expensesRef = collection(db, "expenses");
    const q = query(
      expensesRef,
      where("designerId", "==", userProfile.uid),
      orderBy("date", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot: QuerySnapshot<DocumentData>) => {
      const expensesData = querySnapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
        date: safeConvertToDate(docSnap.data().date),
      })) as Expense[];
      setExpenses(expensesData);
      setExpensesLoading(false);
    }, (error) => {
      console.error("Error fetching expenses: ", error);
      toast({ title: "Erro", description: "Não foi possível carregar as despesas.", variant: "destructive" });
      setExpensesLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile, authLoading, toast]);


  const transactions = useMemo((): Transaction[] => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const incomeTransactions: Transaction[] = income
      .filter(apt => apt.startTime >= monthStart && apt.startTime <= monthEnd)
      .map(apt => ({
        id: `income-${apt.id}`,
        type: 'income',
        date: apt.startTime,
        description: `Serviço: ${apt.serviceName} (${apt.clientName})`,
        amount: apt.servicePrice,
        category: 'Agendamento',
        sourceId: apt.id,
    }));

    const expenseTransactions: Transaction[] = expenses
      .filter(exp => exp.date >= monthStart && exp.date <= monthEnd)
      .map(exp => ({
        id: `expense-${exp.id}`,
        type: 'expense',
        date: exp.date,
        description: exp.name,
        amount: exp.amount,
        category: exp.category || 'Geral',
        sourceId: exp.id,
    }));

    return [...incomeTransactions, ...expenseTransactions]
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [income, expenses]);

  const summary = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
      
    return {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      incomeCount: transactions.filter(t => t.type === 'income').length,
      expenseCount: transactions.filter(t => t.type === 'expense').length,
    };
  }, [transactions]);

  const handleDeleteTransaction = useCallback(async (transaction: Transaction) => {
    if (transaction.type === 'income') {
        toast({ title: "Ação não permitida", description: "Receitas de agendamentos não podem ser excluídas por aqui. Cancele ou altere o agendamento.", variant: "destructive" });
        return;
    }

    if (transaction.type === 'expense') {
        const expenseDocRef = doc(db, 'expenses', transaction.sourceId);
        try {
            await deleteDoc(expenseDocRef);
            toast({ title: 'Despesa Excluída', description: 'A despesa foi removida com sucesso.' });
        } catch (error) {
            console.error("Error deleting expense: ", error);
            toast({ title: 'Erro ao Excluir', description: 'Não foi possível remover a despesa.', variant: 'destructive' });
        }
    }
  }, [toast]);
  

  const loading = authLoading || incomeLoading || expensesLoading;

  return {
    loading,
    userProfile,
    transactions,
    summary,
    handleDeleteTransaction,
  };
}
