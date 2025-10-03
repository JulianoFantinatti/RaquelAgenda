// src/components/appointments/AppointmentCalendarItem.tsx
"use client";

import type { Appointment, AppointmentStatus } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, User, Tag, Pencil, Trash2, CalendarCheck, AlertTriangle, CheckCircle, XCircle, CalendarX } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";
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
import { Badge } from "../ui/badge";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";


interface AppointmentCalendarItemProps {
  appointment: Appointment;
  onDelete?: (appointmentId: string) => void;
  onConfirm?: (appointment: Appointment) => void;
  onCancel?: (appointmentId: string) => void;
  onStatusChange?: (appointmentId: string, newStatus: AppointmentStatus) => void;
}

const statusLabels: Record<AppointmentStatus, string> = {
  Pendente: "Pendente",
  Confirmado_Cliente: "Confirmado (Cliente)",
  Confirmado_Designer: "Confirmado (Designer)",
  Confirmado_Mutuo: "Confirmado (Mútuo)",
  Concluido: "Concluído",
  Cancelado_Cliente: "Cancelado (Cliente)",
  Cancelado_Designer: "Cancelado (Designer)",
  Reagendado: "Reagendado",
};

const designerEditableStatuses: AppointmentStatus[] = [
  'Pendente',
  'Confirmado_Mutuo',
  'Concluido',
  'Cancelado_Designer',
];

const getStatusBadge = (status: AppointmentStatus) => {
  const baseClasses = "text-xs font-medium border cursor-pointer";
  switch (status) {
    case 'Confirmado_Mutuo':
    case 'Confirmado_Designer':
    case 'Confirmado_Cliente':
      return <Badge variant="secondary" className={`${baseClasses} bg-green-100 text-green-800 border-green-200`}><CheckCircle className="mr-1 h-3 w-3" />{statusLabels[status]}</Badge>;
    case 'Pendente':
      return <Badge variant="secondary" className={`${baseClasses} bg-yellow-100 text-yellow-800 border-yellow-200`}><AlertTriangle className="mr-1 h-3 w-3" />{statusLabels[status]}</Badge>;
    case 'Concluido':
      return <Badge variant="secondary" className={`${baseClasses} bg-blue-100 text-blue-800 border-blue-200`}>{statusLabels[status]}</Badge>;
    case 'Cancelado_Cliente':
    case 'Cancelado_Designer':
      return <Badge variant="destructive" className={`${baseClasses} bg-red-100 text-red-800 border-red-200`}><XCircle className="mr-1 h-3 w-3" />{statusLabels[status]}</Badge>;
    default:
      return <Badge variant="outline" className={baseClasses}>{statusLabels[status] || status}</Badge>;
  }
};


export function AppointmentCalendarItem({ appointment, onDelete, onConfirm, onCancel, onStatusChange }: AppointmentCalendarItemProps) {
  const startTimeFormatted = appointment.startTime ? format(appointment.startTime, "HH:mm", { locale: ptBR }) : "N/A";
  const endTimeFormatted = appointment.endTime ? format(appointment.endTime, "HH:mm", { locale: ptBR }) : "N/A";
  const canBeConfirmed = onConfirm && (appointment.status === 'Pendente' || appointment.status === 'Confirmado_Cliente');
  const canBeCancelled = onCancel && !['Concluido', 'Cancelado_Cliente', 'Cancelado_Designer'].includes(appointment.status);


  return (
    <Card className="w-full shadow-sm hover:shadow-md transition-shadow bg-card/70 relative">
      <CardHeader className="pb-3 pt-4 px-4 pr-2"> 
        <CardTitle className="text-base font-medium text-primary-foreground leading-tight flex items-center">
           <Tag className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
           {appointment.serviceName}
        </CardTitle>
        <div className="absolute top-3 right-3">
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0">
                {getStatusBadge(appointment.status)}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Alterar Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {designerEditableStatuses.map(status => (
                 <DropdownMenuItem 
                    key={status}
                    onClick={() => onStatusChange?.(appointment.id, status)}
                    disabled={appointment.status === status}
                  >
                    {statusLabels[status]}
                  </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3 space-y-1.5 text-sm">
        <div className="flex items-center text-muted-foreground">
          <User className="w-3.5 h-3.5 mr-2 text-accent-foreground/80" />
          <span>{appointment.clientName}</span>
        </div>
        <div className="flex items-center text-muted-foreground">
          <Clock className="w-3.5 h-3.5 mr-2 text-accent-foreground/80" />
          <span>{startTimeFormatted} - {endTimeFormatted} ({appointment.serviceDurationMinutes} min)</span>
        </div>
        {appointment.notes && (
          <CardDescription className="text-xs pt-1 italic line-clamp-2">
            Obs: {appointment.notes}
          </CardDescription>
        )}
      </CardContent>
      <CardFooter className="border-t pt-3 pb-3 px-4 flex justify-end flex-wrap gap-2">
        {canBeConfirmed && (
            <Button variant="default" size="sm" onClick={() => onConfirm(appointment)}>
              <CalendarCheck className="mr-1.5 h-3.5 w-3.5" /> Confirmar
            </Button>
        )}
        {canBeCancelled && (
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive">
                        <CalendarX className="mr-1.5 h-3.5 w-3.5" /> Cancelar
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirmar Cancelamento</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja cancelar o agendamento de "{appointment.clientName}" para o serviço "{appointment.serviceName}"? Esta ação mudará o status para "Cancelado (Designer)".
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Voltar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onCancel(appointment.id)} className="bg-destructive hover:bg-destructive/90">
                      Confirmar Cancelamento
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
          </AlertDialog>
        )}
        <Button variant="outline" size="sm" asChild>
          <Link href={`/appointments/edit/${appointment.id}`}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" /> Editar
          </Link>
        </Button>
        {onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Excluir
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir o agendamento de "{appointment.clientName}" para o serviço "{appointment.serviceName}" às {startTimeFormatted}? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(appointment.id)} className="bg-destructive hover:bg-destructive/90">
                  Confirmar Exclusão
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </CardFooter>
    </Card>
  );
}
