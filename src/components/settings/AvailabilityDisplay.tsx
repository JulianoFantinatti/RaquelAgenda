
// src/components/settings/AvailabilityDisplay.tsx
"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { WeeklyAvailability, DayAvailability, UserProfile } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CalendarCheck, CalendarOff } from "lucide-react";

interface AvailabilityDisplayProps {
  userId: string;
}

const daysOfWeekLabels: { key: keyof WeeklyAvailability; label: string }[] = [
  { key: "sunday", label: "Domingo" },
  { key: "monday", label: "Segunda-feira" },
  { key: "tuesday", label: "Terça-feira" },
  { key: "wednesday", label: "Quarta-feira" },
  { key: "thursday", label: "Quinta-feira" },
  { key: "friday", label: "Sexta-feira" },
  { key: "saturday", label: "Sábado" },
];

const AvailabilityDisplaySkeleton = () => (
  <Card className="shadow-lg">
    <CardHeader>
      <Skeleton className="h-7 w-3/4" />
      <Skeleton className="h-4 w-1/2 mt-1" />
    </CardHeader>
    <CardContent className="space-y-4">
      {daysOfWeekLabels.map((day) => (
        <div key={day.key} className="p-4 border rounded-md bg-muted/30">
          <div className="flex justify-between items-center mb-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-20" />
          </div>
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </CardContent>
  </Card>
);

export function AvailabilityDisplay({ userId }: AvailabilityDisplayProps) {
  const [availability, setAvailability] = useState<WeeklyAvailability | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchAvailability = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const userDocRef = doc(db, "users", userId);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const userData = docSnap.data() as UserProfile;
          setAvailability(userData.weeklyAvailability || null);
        } else {
          setError("Perfil do usuário não encontrado.");
        }
      } catch (err) {
        console.error("Error fetching availability:", err);
        setError("Falha ao carregar a disponibilidade.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAvailability();
  }, [userId]);

  if (isLoading) {
    return <AvailabilityDisplaySkeleton />;
  }

  if (error) {
    return (
      <Card className="shadow-lg border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center text-destructive">
            <AlertTriangle className="mr-2 h-5 w-5" /> Erro ao Carregar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!availability) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Disponibilidade Semanal</CardTitle>
          <CardDescription>
            Nenhuma configuração de disponibilidade encontrada.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <CalendarOff className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Clique em "Editar Disponibilidade" para configurar seus horários.</p>
        </CardContent>
      </Card>
    );
  }
  
  const isAnyDayActive = Object.values(availability).some(day => day.active && day.timeBlocks.length > 0);


  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Minha Disponibilidade Semanal</CardTitle>
        <CardDescription>
          Estes são os seus horários de atendimento configurados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {!isAnyDayActive && (
            <div className="text-center py-6 text-muted-foreground">
                <CalendarOff className="mx-auto h-12 w-12 mb-3 opacity-70" />
                <p>Você não configurou nenhum horário de disponibilidade.</p>
                <p className="text-sm">Clique em "Editar Disponibilidade" para definir seus horários.</p>
            </div>
        )}
        {daysOfWeekLabels.map(({ key, label }) => {
          const dayData = availability[key];
          const isActive = dayData?.active && dayData.timeBlocks && dayData.timeBlocks.length > 0;
          const validTimeBlocks = isActive 
            ? dayData.timeBlocks.filter(block => block.startTime && block.endTime && block.startTime < block.endTime)
            : [];

          return (
            <div key={key} className="p-4 border rounded-lg shadow-sm bg-card transition-all hover:shadow-md">
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-lg font-semibold text-primary-foreground">{label}</h3>
                {isActive && validTimeBlocks.length > 0 ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-300">
                    <CalendarCheck className="mr-1.5 h-4 w-4" /> Disponível
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground">
                     <CalendarOff className="mr-1.5 h-4 w-4" /> Indisponível
                  </Badge>
                )}
              </div>
              {isActive && validTimeBlocks.length > 0 ? (
                <div className="space-y-1.5 mt-2">
                  {validTimeBlocks.map((block, index) => (
                    <p key={index} className="text-sm text-foreground">
                      Das <span className="font-medium text-primary">{block.startTime}</span> às <span className="font-medium text-primary">{block.endTime}</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">Nenhum horário definido para este dia.</p>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

