// src/components/appointments/ClientAppointmentCard.tsx
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, CalendarX, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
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
import { Alert, AlertDescription as UIAlertDescription, AlertTitle as UIAlertTitle } from "@/components/ui/alert";
import { format, differenceInHours } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ClientAppointmentCardProps {
  appointment: Appointment;
  onConfirm?: (appointmentId: string) => void;
  onCancel?: (appointmentId: string) => void;
}

const getStatusChip = (status: AppointmentStatus) => {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border";
  switch (status) {
    case 'Confirmado_Mutuo':
    case 'Confirmado_Cliente':
    case 'Confirmado_Designer':
      return <span className={`${baseClasses} bg-green-100 text-green-800 border-green-200`}><CheckCircle className="w-3 h-3 mr-1" /> Confirmado</span>;
    case 'Pendente':
      return <span className={`${baseClasses} bg-yellow-100 text-yellow-800 border-yellow-200`}><AlertTriangle className="w-3 h-3 mr-1" /> Pendente de Confirmação</span>;
    case 'Concluido':
      return <span className={`${baseClasses} bg-blue-100 text-blue-800 border-blue-200`}>Concluído</span>;
    case 'Cancelado_Cliente':
    case 'Cancelado_Designer':
      return <span className={`${baseClasses} bg-red-100 text-red-800 border-red-200`}><XCircle className="w-3 h-3 mr-1" /> Cancelado</span>;
    default:
      return <span className={`${baseClasses} bg-gray-100 text-gray-800 border-gray-200`}>{status}</span>;
  }
};

export function ClientAppointmentCard({ appointment, onConfirm, onCancel }: ClientAppointmentCardProps) {
  const canConfirm = onConfirm && (appointment.status === 'Pendente' || appointment.status === 'Confirmado_Designer');
  const canCancel = onCancel && !['Concluido', 'Cancelado_Cliente', 'Cancelado_Designer'].includes(appointment.status);

  const now = new Date();
  const isWithin24Hours = differenceInHours(appointment.startTime, now) < 24;

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">{appointment.serviceName}</CardTitle>
        <CardDescription>
          Data: {format(appointment.startTime, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          {' às '}
          {format(appointment.startTime, "HH:mm", { locale: ptBR })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <p className="font-medium">Status:</p>
          {getStatusChip(appointment.status)}
        </div>
      </CardContent>
      {(canConfirm || canCancel) && (
        <CardFooter className="border-t pt-4 flex justify-end space-x-3">
          {canCancel && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <CalendarX className="mr-2 h-4 w-4" /> Cancelar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar Cancelamento</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza de que deseja cancelar seu agendamento para "{appointment.serviceName}"?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                
                {isWithin24Hours && appointment.startTime > now && (
                  <Alert variant="destructive" className="text-left">
                    <AlertTriangle className="h-4 w-4" />
                    <UIAlertTitle>Atenção: Possível Cobrança de Taxa</UIAlertTitle>
                    <UIAlertDescription>
                      Cancelamentos com menos de 24 horas de antecedência estão sujeitos à cobrança de 50% do valor do serviço.
                    </UIAlertDescription>
                  </Alert>
                )}

                <AlertDialogFooter>
                  <AlertDialogCancel>Voltar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onCancel && onCancel(appointment.id)} className="bg-destructive hover:bg-destructive/90">
                    Sim, Cancelar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          {canConfirm && (
            <Button size="sm" onClick={() => onConfirm && onConfirm(appointment.id)}>
              <CalendarCheck className="mr-2 h-4 w-4" />
              Confirmar Agendamento
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
