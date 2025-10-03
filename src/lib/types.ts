
import type { Timestamp } from 'firebase/firestore';

export interface TimeBlock {
  startTime: string;
  endTime: string;
}

export interface DayAvailability {
  active: boolean;
  timeBlocks: TimeBlock[];
}

export type WeeklyAvailability = {
  sunday: DayAvailability;
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
};

export interface Address {
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
}

export interface SocialMedia {
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'designer' | 'client' | 'admin'; // admin can be used for initial setup or superuser
  phoneNumber?: string | null;
  photoURL?: string | null;
  notes?: string | null; 
  createdAt?: Timestamp; // Firestore Timestamp
  updatedAt?: Timestamp; // Firestore Timestamp
  weeklyAvailability?: WeeklyAvailability;
  cpf?: string | null;
  address?: Address | null;
  socialMedia?: SocialMedia | null;
}

// Client type for manually added clients by designer (no login)
export interface Client {
  id: string; // Firestore document ID
  name: string;
  phone: string;
  email?: string | null;
  notes?: string | null;
  designerId: string; // UID of the designer who created/manages this client
  createdAt: Timestamp; // Firestore Timestamp
  updatedAt: Timestamp; // Firestore Timestamp
  cpf?: string | null;
  address?: Address | null;
  socialMedia?: SocialMedia | null;
}

export type ClientFormData = Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'designerId'>;


export interface Service {
  id: string; // Firestore document ID
  name: string;
  description: string;
  price: number;
  durationMinutes: number; // Duration in minutes
  designerId: string; // UID of the designer who offers this service
  createdAt: Timestamp; // Firestore Timestamp
  updatedAt: Timestamp; // Firestore Timestamp
}

export type AppointmentStatus =
  | "Pendente"          // Pending confirmation from both
  | "Confirmado_Cliente" // Confirmed by client, pending designer
  | "Confirmado_Designer"// Confirmed by designer, pending client
  | "Confirmado_Mutuo"   // Confirmed by both
  | "Concluido"          // Service completed
  | "Cancelado_Cliente"  // Cancelled by client
  | "Cancelado_Designer" // Cancelled by designer
  | "Reagendado";        // Appointment was rescheduled

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string; // Denormalized for easier display
  clientEmail?: string; // Denormalized
  clientPhone: string; // Denormalized
  designerId: string;
  serviceId: string;
  serviceName: string; // Denormalized
  servicePrice: number; // Denormalized
  serviceDurationMinutes: number; // Denormalized
  startTime: Date; // Changed from Timestamp to Date for easier use with date-fns and react-day-picker
  endTime: Date;   // Changed from Timestamp to Date
  status: AppointmentStatus;
  confirmedByClient: boolean;
  confirmedByDesigner: boolean;
  notes?: string;
  createdAt: Date; // Changed from Timestamp to Date
  updatedAt: Date; // Changed from Timestamp to Date
}

export type ExpenseType = 'manual' | 'recorrente';
export type ExpenseFrequency = 'diario' | 'semanal' | 'mensal' | 'anual';

export interface Expense {
  id: string;
  designerId: string;
  name: string;
  amount: number;
  type: ExpenseType;
  date: Date;
  frequency?: ExpenseFrequency;
  category?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
    id: string;
    type: 'income' | 'expense';
    date: Date;
    description: string;
    amount: number;
    category?: string;
    sourceId: string; // Original appointment or expense ID
}


// For forms, we might use partial types or specific DTOs
export type AppointmentFormData = Omit<Appointment, 'id' | 'createdAt' | 'updatedAt' | 'endTime' | 'clientName' | 'serviceName' | 'servicePrice' | 'serviceDurationMinutes' | 'startTime'> & {
  startTimeForm: Date; // Use JS Date for form input, distinguishing from the main startTime
};


export interface LoginClientEditFormValues {
  displayName: string;
  phoneNumber?: string;
  notes?: string; 
}
