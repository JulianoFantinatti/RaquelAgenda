// src/components/finance/TransactionListItem.tsx
"use client";

import type { Transaction } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownLeft, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface TransactionListItemProps {
  transaction: Transaction;
  onDelete: (transaction: Transaction) => void;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};


export function TransactionListItem({ transaction, onDelete }: TransactionListItemProps) {
  const isIncome = transaction.type === 'income';

  return (
    <li className="flex items-center justify-between p-3 bg-card rounded-lg shadow-sm hover:bg-muted/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-full ${isIncome ? 'bg-green-100' : 'bg-red-100'}`}>
          {isIncome 
            ? <ArrowUpRight className="h-5 w-5 text-green-600" /> 
            : <ArrowDownLeft className="h-5 w-5 text-red-600" />
          }
        </div>
        <div className="flex-grow">
          <p className="font-medium text-foreground">{transaction.description}</p>
          <p className="text-sm text-muted-foreground flex items-center">
            <Calendar className="mr-1.5 h-3.5 w-3.5" />
            {format(transaction.date, 'PP', { locale: ptBR })}
            {transaction.category && (
                 <span className="ml-2 text-xs font-semibold text-primary/80 bg-primary/10 px-1.5 py-0.5 rounded-md">
                    {transaction.category}
                 </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <p className={`font-semibold ${isIncome ? 'text-green-600' : 'text-red-600'}`}>
          {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
        </p>
        {!isIncome && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Excluir despesa</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir a despesa "{transaction.description}"? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(transaction)} className="bg-destructive hover:bg-destructive/90">
                  Confirmar Exclusão
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </li>
  );
}
