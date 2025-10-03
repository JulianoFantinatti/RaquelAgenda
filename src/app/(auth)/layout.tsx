
import type { ReactNode } from 'react';
import Image from 'next/image';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/30 via-background to-accent/30 p-4 font-body">
      <main className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Image 
            src="/logo.png" 
            alt="TF Logo" 
            width={80} 
            height={80}
            className="mx-auto rounded-full shadow-md"
            data-ai-hint="TF studio" 
          />
          <h1 className="mt-6 text-4xl font-headline font-bold tracking-tight text-primary-foreground">
            Thaiane Fantinatto Studio Agenda
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Bem-vindo(a) de volta! Acesse sua conta.
          </p>
        </div>
        {children}
      </main>
    </div>
  );
}
