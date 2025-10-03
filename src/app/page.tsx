
"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useHomePageLogic } from "@/hooks/useHomePageLogic";

export default function HomePage() {
  const { loading } = useHomePageLogic();

  // Display a loading state while checking auth/redirecting
  // The actual redirection is handled by the hook
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
        <Skeleton className="h-12 w-12 rounded-full bg-primary/20 mb-4" />
        <Skeleton className="h-8 w-48 bg-primary/20 mb-2" />
        <Skeleton className="h-4 w-32 bg-muted" />
        <p className="mt-4 text-muted-foreground font-body">Carregando...</p>
      </div>
    );
  }

  // Fallback content if redirection takes time or for some edge cases,
  // though usually users will be redirected before this is shown for long.
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <p className="text-muted-foreground font-body">Redirecionando...</p>
    </div>
  );
}
