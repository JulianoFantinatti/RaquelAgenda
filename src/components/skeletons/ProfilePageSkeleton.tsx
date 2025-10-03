
// src/components/skeletons/ProfilePageSkeleton.tsx
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfilePageSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-2xl mx-auto animate-pulse">
        <CardHeader className="items-center">
          <Skeleton className="h-24 w-24 rounded-full bg-muted mb-4" />
          <Skeleton className="h-6 w-1/2 bg-muted rounded" />
          <Skeleton className="h-4 w-1/3 bg-muted rounded mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4 bg-muted rounded" />
            <Skeleton className="h-10 w-full bg-muted rounded" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4 bg-muted rounded" />
            <Skeleton className="h-10 w-full bg-muted rounded" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/4 bg-muted rounded" />
            <Skeleton className="h-10 w-full bg-muted rounded" />
          </div>
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-24 bg-primary rounded ml-auto" />
        </CardFooter>
      </Card>
    </div>
  );
}
