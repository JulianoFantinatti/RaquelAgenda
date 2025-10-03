"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { navigationLinks, type NavItem } from '@/config/navigation';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AppSidebarProps {
  isMobile?: boolean; // To adjust behavior or styling if needed for mobile variant
  onLinkClick?: () => void; // Callback for when a link is clicked, useful for closing mobile sidebar
  isCollapsed?: boolean; // For collapsed sidebar state (icon only)
}

export function AppSidebar({ onLinkClick, isCollapsed = false }: AppSidebarProps) {
  const pathname = usePathname();
  const { userProfile } = useAuth();

  const accessibleLinks = navigationLinks.filter(link => 
    userProfile?.role && link.roles.includes(userProfile.role)
  );

  const SidebarLink = ({ item }: { item: NavItem }) => (
    <li key={item.href}>
      <Button
        asChild
        variant={pathname === item.href ? "secondary" : "ghost"}
        className={cn(
          "w-full justify-start text-base h-12",
          isCollapsed && "justify-center px-0",
          pathname === item.href && "font-semibold bg-primary/20 text-primary hover:bg-primary/30"
        )}
        onClick={onLinkClick}
        aria-current={pathname === item.href ? "page" : undefined}
      >
        <Link href={item.href} className={cn("flex items-center w-full", isCollapsed ? "justify-center" : "px-3")}>
          <item.icon className={cn("h-5 w-5", isCollapsed ? "" : "mr-3")} />
          {!isCollapsed && <span className="truncate">{item.title}</span>}
        </Link>
      </Button>
    </li>
  );

  return (
    <TooltipProvider delayDuration={0}>
      <aside 
        className={cn(
          "h-full flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
          isCollapsed ? "w-20" : "w-64"
        )}
        aria-label="Menu Principal"
      >
        <ScrollArea className="flex-1">
          <nav className="py-4 px-2">
            <ul className="space-y-1">
              {accessibleLinks.map((item) => 
                isCollapsed ? (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      <div> {/* TooltipTrigger needs a direct child that can receive ref */}
                        <SidebarLink item={item} />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="bg-background text-foreground border shadow-md rounded-md px-2 py-1 text-sm">
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <SidebarLink key={item.href} item={item} />
                )
              )}
            </ul>
          </nav>
        </ScrollArea>
        {!isCollapsed && (
          <div className="p-4 mt-auto border-t">
            <p className="text-xs text-muted-foreground">
              Thaiane Fantinatto Studio Agenda &copy; {new Date().getFullYear()}
            </p>
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}
