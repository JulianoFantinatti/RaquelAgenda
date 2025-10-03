// src/components/clients/ClientListItem.tsx
import Link from 'next/link';
import type { Client } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Edit3, Trash2, UserX, FileText } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { ListItemCard } from '@/components/common/ListItemCard'; // New Import

interface ClientListItemProps {
  client: Client;
  onDelete: (clientId: string) => void;
}

export function ClientListItem({ client, onDelete }: ClientListItemProps) {
  const getManualClientInitials = (name: string) => {
    if (!name) return 'CL';
    const names = name.split(' ');
    if (names.length > 1 && names[0] && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    if (names[0]) {
     return names[0].substring(0, 2).toUpperCase();
    }
    return 'CL';
  };

  return (
    <ListItemCard>
      <div className="flex items-center gap-3 flex-grow">
        <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-accent/30 text-accent-foreground font-semibold">
                {getManualClientInitials(client.name)}
            </AvatarFallback>
        </Avatar>
        <div className="flex-grow">
            <h3 className="text-md font-medium text-foreground">{client.name}</h3>
            {client.phone && (
                <p className="text-sm text-muted-foreground flex items-center mt-0.5">
                    <Phone className="mr-1.5 h-3 w-3" /> {client.phone}
                </p>
            )}
            {client.email && (
                <p className="text-sm text-muted-foreground flex items-center mt-0.5">
                    <Mail className="mr-1.5 h-3 w-3" /> {client.email}
                </p>
            )}
            {client.notes && (
                <p className="text-xs text-muted-foreground mt-1.5 pt-1.5 border-t border-dashed line-clamp-2 flex items-start">
                    <FileText className="mr-1.5 h-3 w-3 mt-0.5 flex-shrink-0" /> 
                    <span className="flex-grow">Obs: {client.notes}</span>
                </p>
            )}
        </div>
      </div>

      <div className="flex-shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto self-start sm:self-center">
        <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
          <Link href={`/clients/edit/${client.id}`}> 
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
              <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir o cliente "{client.name}"? Esta ação não pode ser desfeita e removerá apenas o cadastro manual (não afeta usuários com login).
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(client.id)} className="bg-destructive hover:bg-destructive/90">
                Confirmar Exclusão
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
         <Badge variant="outline" className="border-orange-500 text-orange-600 mt-2 sm:mt-0 py-1 px-2 self-center">
            <UserX className="mr-1.5 h-3 w-3" /> Manual
          </Badge>
      </div>
    </ListItemCard>
  );
}
