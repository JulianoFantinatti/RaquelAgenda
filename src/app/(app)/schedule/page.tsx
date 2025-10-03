// src/app/(app)/schedule/page.tsx
"use client";

import { SchedulingForm } from "@/components/scheduling/SchedulingForm";
import { SchedulingPageSkeleton } from "@/components/skeletons/SchedulingPageSkeleton";
import { useSchedulePageLogic } from "@/hooks/useSchedulePageLogic";

export default function SchedulePage() {
  const { userProfile, loading } = useSchedulePageLogic();

  if (loading || !userProfile || userProfile.role !== 'client') {
    return <SchedulingPageSkeleton />;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-headline font-bold text-primary-foreground">Agendar um Novo Horário</h1>
        <p className="text-muted-foreground">Escolha o serviço, a data e o horário desejado.</p>
      </div>
      <div className="max-w-2xl mx-auto">
        <SchedulingForm />
      </div>
    </div>
  );
}
