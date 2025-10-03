
// src/components/skeletons/ServicesPageSkeleton.tsx
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ServicesPageSkeleton() {
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="space-y-2">
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-52 rounded-md" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="flex justify-between items-start">
                <Skeleton className="h-6 w-3/5 mb-1" />
                <Skeleton className="h-6 w-1/4" />
              </div>
              <Skeleton className="h-4 w-4/5 mt-1" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center">
                <Skeleton className="h-4 w-4 mr-2 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex items-start">
                <Skeleton className="h-4 w-4 mr-2 mt-0.5 rounded-full flex-shrink-0" />
                <div className="space-y-1.5 flex-grow">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4 flex justify-end space-x-2">
              <Skeleton className="h-9 w-24 rounded-md" />
              <Skeleton className="h-9 w-24 rounded-md" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
