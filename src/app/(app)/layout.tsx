"use client";

import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !currentUser) {
      router.replace('/login');
    }
  }, [currentUser, loading, router]);

  if (loading || !currentUser) {
    // Full page loading skeleton matching the AppShell structure
    return (
      <div className="flex h-screen bg-background">
        {/* Desktop Sidebar Skeleton */}
        <div className="hidden md:flex md:flex-shrink-0">
          <div className="w-64 h-full bg-card border-r p-4 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-5/6" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-4/6" />
            <Skeleton className="h-8 w-full mt-auto" />
          </div>
        </div>
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header Skeleton */}
          <div className="h-16 border-b bg-card p-4 flex items-center justify-between">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
          {/* Main Content Skeleton */}
          <div className="flex-1 p-8">
            <Skeleton className="h-12 w-1/3 mb-6" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
