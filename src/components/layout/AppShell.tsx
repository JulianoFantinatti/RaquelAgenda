"use client";

import { useState, type ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { AppSidebar } from './AppSidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"; // Added SheetHeader, SheetTitle
import { Button } from '../ui/button';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const isMobile = useIsMobile();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  const toggleMobileSidebar = () => setMobileSidebarOpen(!mobileSidebarOpen);
  const toggleDesktopSidebar = () => setDesktopSidebarCollapsed(!desktopSidebarCollapsed);

  return (
    <div className="flex h-screen bg-background font-body">
      {isMobile ? (
        <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
          {/* Trigger is part of AppHeader for mobile */}
          <SheetContent side="left" className="p-0 w-64 bg-card border-r flex flex-col">
            <SheetHeader className="p-4 border-b">
              <SheetTitle className="text-lg font-semibold text-primary-foreground text-left">Menu Principal</SheetTitle>
            </SheetHeader>
            <AppSidebar onLinkClick={() => setMobileSidebarOpen(false)} />
          </SheetContent>
        </Sheet>
      ) : (
        <div className="hidden md:flex md:flex-shrink-0">
           <AppSidebar isCollapsed={desktopSidebarCollapsed} />
        </div>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader 
          onToggleSidebar={isMobile ? toggleMobileSidebar : undefined} 
          onToggleDesktopSidebar={!isMobile ? toggleDesktopSidebar : undefined}
          isDesktopSidebarCollapsed={!isMobile ? desktopSidebarCollapsed : undefined}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
