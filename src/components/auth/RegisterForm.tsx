"use client";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useRegisterForm } from '@/hooks/useRegisterForm'; // Import the custom hook
import { useGoogleAuth } from '@/hooks/useGoogleAuth';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M22.56 12.25C22.56 11.45 22.49 10.66 22.35 9.88H12.24V14.4H18.06C17.74 16.03 16.83 17.41 15.48 18.28V21.09H19.5C21.46 19.33 22.56 16.52 22.56 12.25Z" fill="#4285F4"/>
        <path d="M12.24 23C15.22 23 17.7 22.01 19.5 20.25L15.48 17.44C14.48 18.1 13.43 18.5 12.24 18.5C9.89 18.5 7.89 16.86 7.14 14.63H3.03V17.52C4.9 20.71 8.29 23 12.24 23Z" fill="#34A853"/>
        <path d="M7.14 14.63C6.88 13.88 6.74 13.08 6.74 12.25C6.74 11.42 6.88 10.62 7.14 9.87V6.98H3.03C2.15 8.78 1.63 10.84 1.63 12.25C1.63 13.66 2.15 15.72 3.03 17.52L7.14 14.63Z" fill="#FBBC05"/>
        <path d="M12.24 6.5C13.66 6.5 14.92 6.99 15.86 7.87L19.58 4.23C17.7 2.47 15.22 1.5 12.24 1.5C8.29 1.5 4.9 3.79 3.03 6.98L7.14 9.87C7.89 7.64 9.89 6.5 12.24 6.5Z" fill="#EA4335"/>
    </svg>
);

export function RegisterForm() {
  const {
    form,
    loading,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    onSubmit,
  } = useRegisterForm(); // Use the custom hook
  const { signInWithGoogle, loading: googleLoading } = useGoogleAuth();

  const isAnyLoading = loading || googleLoading;

  return (
    <Card className="w-full shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Criar Conta de Cliente</CardTitle>
        <CardDescription>
          Preencha os campos abaixo ou use o Google para se cadastrar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Completo</Label>
            <Input id="name" placeholder="Seu nome" {...form.register('name')} disabled={isAnyLoading} />
            {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="seuemail@exemplo.com" {...form.register('email')} disabled={isAnyLoading} />
            {form.formState.errors.email && <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" {...form.register('password')} disabled={isAnyLoading} />
              <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Esconder senha" : "Mostrar senha"} disabled={isAnyLoading}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>
            {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar Senha</Label>
             <div className="relative">
              <Input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" {...form.register('confirmPassword')} disabled={isAnyLoading} />
              <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => setShowConfirmPassword(!showConfirmPassword)} aria-label={showConfirmPassword ? "Esconder senha" : "Mostrar senha"} disabled={isAnyLoading}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </Button>
            </div>
            {form.formState.errors.confirmPassword && <p className="text-sm text-destructive">{form.formState.errors.confirmPassword.message}</p>}
          </div>
          
          <Button type="submit" className="w-full" disabled={isAnyLoading}>
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Criando conta...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" /> Criar Conta
              </>
            )}
          </Button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Ou continue com
            </span>
          </div>
        </div>

        <Button variant="outline" className="w-full" onClick={signInWithGoogle} disabled={isAnyLoading}>
          {googleLoading ? (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <GoogleIcon className="mr-2 h-5 w-5" />
          )}
          Google
        </Button>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-sm text-muted-foreground">
          Já tem uma conta?{' '}
          <Button variant="link" asChild className="p-0 h-auto text-primary hover:underline">
            <Link href="/login">Faça login</Link>
          </Button>
        </p>
      </CardFooter>
    </Card>
  );
}
