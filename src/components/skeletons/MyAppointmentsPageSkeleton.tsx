
// src/components/skeletons/MyAppointmentsPageSkeleton.tsx
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MyAppointmentsPageSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 animate-pulse">
        <Skeleton className="h-8 bg-muted rounded w-1/3 mb-2" />
        <Skeleton className="h-4 bg-muted rounded w-1/2" />
      </div>
      <div className="space-y-6">
        {[1, 2].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <Skeleton className="h-6 bg-muted rounded w-3/4 mb-1" />
              <Skeleton className="h-4 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 bg-muted rounded w-1/4 mb-2" />
              <Skeleton className="h-4 bg-muted rounded w-1/3" />
            </CardContent>
            <CardFooter className="space-x-2">
              <Skeleton className="h-10 bg-muted rounded w-24" />
              <Skeleton className="h-10 bg-muted rounded w-24" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
