// src/app/(app)/finance/page.tsx
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, ArrowUpCircle, ArrowDownCircle, Banknote } from 'lucide-react';
import { useFinancePageLogic } from '@/hooks/useFinancePageLogic';
import { FinancePageSkeleton } from '@/components/skeletons/FinancePageSkeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ExpenseForm } from '@/components/finance/ExpenseForm';
import { TransactionListItem } from '@/components/finance/TransactionListItem';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export default function FinancePage() {
  const {
    loading,
    userProfile,
    transactions,
    summary,
    handleDeleteTransaction,
  } = useFinancePageLogic();

  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);

  if (loading) {
    return <FinancePageSkeleton />;
  }

  if (!userProfile || userProfile.role !== 'designer') {
    // This should be handled by the layout, but as a fallback
    return <FinancePageSkeleton />;
  }
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary-foreground">Controle Financeiro</h1>
          <p className="text-muted-foreground">Monitore suas receitas, despesas e saldo.</p>
        </div>
        <Dialog open={isExpenseFormOpen} onOpenChange={setIsExpenseFormOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-5 w-5" /> Adicionar Despesa
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nova Despesa</DialogTitle>
                </DialogHeader>
                <ExpenseForm onSaveSuccess={() => setIsExpenseFormOpen(false)} />
            </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total (Mês)</CardTitle>
            <ArrowUpCircle className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalIncome)}</div>
            <p className="text-xs text-muted-foreground">de {summary.incomeCount} agendamentos concluídos</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Despesa Total (Mês)</CardTitle>
            <ArrowDownCircle className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalExpenses)}</div>
            <p className="text-xs text-muted-foreground">de {summary.expenseCount} despesas</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-primary/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo (Mês)</CardTitle>
            <Banknote className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${summary.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(summary.balance)}
            </div>
            <p className="text-xs text-muted-foreground">Receita - Despesas</p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions List */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Últimas Transações</CardTitle>
          <CardDescription>Lista de receitas e despesas do mês atual.</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <EmptyState
              icon={<Banknote className="mx-auto h-16 w-16" />}
              title="Nenhuma transação encontrada"
              description="Agendamentos concluídos e despesas adicionadas aparecerão aqui."
              cardClassName="border-dashed border-2 bg-muted/30 shadow-none"
              contentClassName="py-10"
            />
          ) : (
            <ul className="space-y-3">
              {transactions.map(transaction => (
                <TransactionListItem
                  key={transaction.id}
                  transaction={transaction}
                  onDelete={handleDeleteTransaction}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
