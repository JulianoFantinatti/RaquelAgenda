
// src/components/skeletons/AppointmentsPageSkeleton.tsx
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AppointmentsPageSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="space-y-2">
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-52 rounded-md" />
      </div>
      
      {/* Tabs Skeleton */}
      <div className="mb-6">
        <Skeleton className="h-10 w-48 rounded-md" />
      </div>

      {/* Monthly View Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <div className="md:col-span-1">
          <Skeleton className="h-[330px] w-full rounded-md shadow-md" /> {/* Calendar Skeleton */}
        </div>
        <div className="md:col-span-2 space-y-4">
          <Skeleton className="h-7 w-1/2" /> {/* Title for appointments list */}
          <Skeleton className="h-16 w-full rounded-md" />
          <Skeleton className="h-16 w-full rounded-md" />
          <Skeleton className="h-16 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}
