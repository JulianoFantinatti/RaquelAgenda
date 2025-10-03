
// src/components/clients/LoginClientListItem.tsx
"use client";

import Link from 'next/link';
import type { UserProfile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Edit3, Trash2, UserCheck } from "lucide-react";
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
import { ListItemCard } from '@/components/common/ListItemCard';

interface LoginClientListItemProps {
  client: UserProfile;
  onDelete: (userId: string) => void;
}

export function LoginClientListItem({ client, onDelete }: LoginClientListItemProps) {
  const getInitials = (name: string | null | undefined, email?: string | null | undefined) => {
    if (!name && !email) return '??';
    if (!name) return email?.[0]?.toUpperCase() || '?';
    
    const names = name.split(' ');
    if (names.length > 1 && names[0] && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    if (names[0]) {
     return names[0].substring(0, 2).toUpperCase();
    }
    return email?.[0]?.toUpperCase() || '?';
  };

  return (
    <ListItemCard>
      <div className="flex items-center gap-3 flex-grow">
        <Avatar className="h-10 w-10">
          <AvatarImage src={client.photoURL || undefined} alt={client.displayName || "Avatar"} />
          <AvatarFallback className="bg-primary/20 text-primary font-semibold">
            {getInitials(client.displayName, client.email)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="text-md font-medium text-foreground">{client.displayName || 'Nome não informado'}</h3>
          <p className="text-sm text-muted-foreground">{client.email}</p>
          {client.phoneNumber && <p className="text-xs text-muted-foreground mt-0.5">Tel: {client.phoneNumber}</p>}
        </div>
      </div>
      <div className="flex-shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto self-start sm:self-center">
        <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
          {/* Updated link to point to the unified edit page */}
          <Link href={`/clients/edit/${client.uid}`}>
            <Edit3 className="mr-2 h-4 w-4" /> Editar
          </Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="w-full sm:w-auto">
              <Trash2 className="mr-2 h-4 w-4" /> Excluir
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar Remoção de Perfil</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja remover o perfil do cliente "{client.displayName || client.email}" do sistema de agendamento?
                <br /><br /><strong>Importante:</strong> Esta ação removerá os dados do perfil (como telefone, etc.) armazenados no sistema, mas <strong>não</strong> excluirá a conta de login do usuário. O usuário ainda poderá fazer login, mas pode precisar recadastrar algumas informações.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(client.uid)} className="bg-destructive hover:bg-destructive/90">
                Confirmar Remoção
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Badge variant="outline" className="border-green-500 text-green-600 mt-2 sm:mt-0 py-1 px-2 self-center">
          <UserCheck className="mr-1.5 h-3 w-3" /> Com Login
        </Badge>
      </div>
    </ListItemCard>
  );
}
