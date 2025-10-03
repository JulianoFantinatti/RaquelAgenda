import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard, Users, CalendarDays, Scissors, UserCircle, Settings, DollarSign, CalendarPlus } from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  disabled?: boolean;
  external?: boolean;
  label?: string;
  description?: string;
  roles: ('designer' | 'client')[]; // Roles that can see this link
}

export const navigationLinks: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['designer'],
    description: "Visão geral dos seus agendamentos e atividades."
  },
  {
    title: 'Dashboard',
    href: '/client-dashboard',
    icon: LayoutDashboard,
    roles: ['client'],
    description: "Visão geral dos seus agendamentos."
  },
  {
    title: 'Meus Agendamentos',
    href: '/my-appointments',
    icon: CalendarDays,
    roles: ['client'],
    description: "Veja e gerencie seus horários agendados."
  },
  {
    title: 'Gerenciar Clientes',
    href: '/clients',
    icon: Users,
    roles: ['designer'],
    description: "Adicione, visualize e edite informações dos seus clientes."
  },
  {
    title: 'Gerenciar Agendamentos',
    href: '/appointments',
    icon: CalendarDays,
    roles: ['designer'],
    description: "Controle todos os agendamentos."
  },
  {
    title: 'Gerenciar Serviços',
    href: '/services',
    icon: Scissors,
    roles: ['designer'],
    description: "Configure os serviços que você oferece."
  },
  {
    title: 'Controle Financeiro',
    href: '/finance',
    icon: DollarSign,
    roles: ['designer'],
    description: "Gerencie suas receitas e despesas."
  },
  {
    title: 'Meu Perfil',
    href: '/profile',
    icon: UserCircle,
    roles: ['designer', 'client'],
    description: "Edite suas informações pessoais e configurações."
  },
  // Example of a settings link, could be role-specific
  // {
  //   title: 'Configurações',
  //   href: '/settings',
  //   icon: Settings,
  //   roles: ['designer'],
  //   description: "Ajustes gerais do sistema para designer."
  // },
];
