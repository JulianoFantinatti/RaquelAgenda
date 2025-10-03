"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { LogOut, UserCircle, Settings, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Image from 'next/image';
import { ThemeToggle } from './ThemeToggle'; // Import ThemeToggle

interface AppHeaderProps {
  onToggleSidebar?: () => void; // For mobile sidebar toggle
  onToggleDesktopSidebar?: () => void;
  isDesktopSidebarCollapsed?: boolean;
}

export function AppHeader({ 
  onToggleSidebar, 
  onToggleDesktopSidebar, 
  isDesktopSidebarCollapsed 
}: AppHeaderProps) {
  const { currentUser, userProfile } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error("Logout error:", error);
      // Handle logout error (e.g., display a toast)
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card shadow-sm">
      <div className="container flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          {onToggleSidebar && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="mr-2 md:hidden"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-6 w-6" />
            </Button>
          )}

          {onToggleDesktopSidebar && (
             <Button 
                variant="ghost" 
                size="icon" 
                onClick={onToggleDesktopSidebar} 
                className="mr-2 hidden md:inline-flex"
                aria-label={isDesktopSidebarCollapsed ? "Expandir menu" : "Recolher menu"}
              >
              {isDesktopSidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </Button>
          )}

          <Link href="/" className="flex items-center space-x-2">
            <Image 
              src="/logo.png" 
              alt="Thaiane Fantinatto Studio Agenda Logo" 
              width={32} 
              height={32}
              className="rounded-md"
              data-ai-hint="TF studio"
            />
            <span className="font-headline text-xl font-bold text-primary">
              Thaiane Fantinatto Studio Agenda
            </span>
          </Link>
        </div>

        <div className="flex items-center space-x-4">
          <ThemeToggle /> 
          {currentUser && userProfile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={userProfile.photoURL || undefined} alt={userProfile.displayName || 'User avatar'} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getInitials(userProfile.displayName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{userProfile.displayName || 'Usuário'}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {userProfile.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/profile')}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  <span>Meu Perfil</span>
                </DropdownMenuItem>
                {userProfile.role === 'designer' && (
                  <DropdownMenuItem onClick={() => router.push('/settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Configurações</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild>
              <Link href="/login">Entrar</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
