// src/components/Providers.tsx
"use client";

import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext'; // Import ThemeProvider
import type { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="tf-studio-theme">
      <AuthProvider>
        {/* You can add other global providers here */}
        {children}
      </AuthProvider>
    </ThemeProvider>
  );
}
