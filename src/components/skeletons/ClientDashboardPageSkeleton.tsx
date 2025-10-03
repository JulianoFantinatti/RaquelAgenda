// src/components/skeletons/ClientDashboardPageSkeleton.tsx
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ClientDashboardPageSkeleton() {
  return (
    <div className="container mx-auto py-8 animate-pulse">
      <div className="mb-8">
        <Skeleton className="h-8 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2" />
      </div>

      {/* Stat Cards Skeleton */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-5 w-5 rounded-sm" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-1/3 mb-1" />
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main content grid skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column skeleton */}
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-8 w-1/2" />
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-5 w-1/3" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-5 w-1/3" />
            </CardContent>
          </Card>
        </div>

        {/* Right column skeleton */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-2/3" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-5 w-12" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-12" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
