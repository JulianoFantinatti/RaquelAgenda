
// src/components/dashboard/UpcomingAppointmentCard.tsx
"use client";

import type { Appointment } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { EmptyState } from "../common/EmptyState";
import { CalendarDays, Clock, User, ArrowRight, Tag } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface UpcomingAppointmentCardProps {
    appointment: Appointment | null;
}

export function UpcomingAppointmentCard({ appointment }: UpcomingAppointmentCardProps) {
    return (
        <Card className="shadow-lg h-full">
            <CardHeader>
                <CardTitle className="flex items-center">
                    <CalendarDays className="mr-2 h-6 w-6 text-primary" />
                    Próximo Agendamento
                </CardTitle>
            </CardHeader>
            <CardContent>
                {appointment ? (
                    <div className="space-y-3">
                         <div className="font-semibold text-primary-foreground text-lg">
                            {format(appointment.startTime, "PPP", { locale: ptBR })}
                        </div>
                        <div className="flex items-center text-muted-foreground">
                            <Clock className="w-4 h-4 mr-2" />
                            <span>{format(appointment.startTime, "HH:mm")} - {format(appointment.endTime, "HH:mm")}</span>
                        </div>
                         <div className="flex items-center text-muted-foreground">
                            <Tag className="w-4 h-4 mr-2" />
                            <span>{appointment.serviceName}</span>
                        </div>
                        <div className="flex items-center text-muted-foreground">
                            <User className="w-4 h-4 mr-2" />
                            <span>{appointment.clientName}</span>
                        </div>
                    </div>
                ) : (
                    <EmptyState
                        icon={<CalendarDays className="h-12 w-12" />}
                        title="Nenhum agendamento futuro"
                        description="Não há compromissos agendados."
                        cardClassName="border-none shadow-none"
                        contentClassName="py-2"
                    />
                )}
            </CardContent>
            {appointment && (
                <CardFooter className="border-t pt-4">
                     <Button asChild variant="default" className="w-full">
                        <Link href={`/appointments/edit/${appointment.id}`}>
                            Ver Detalhes <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardFooter>
            )}
        </Card>
    )
}
