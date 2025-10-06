'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import DengueLogo from '@/components/dengue-logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="mx-auto w-full max-w-sm shadow-lg">
        <CardHeader className="space-y-4 text-center">
          <div className="inline-block rounded-full bg-primary/10 p-4">
            <DengueLogo className="mx-auto h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Notificador de Dengue</CardTitle>
          <CardDescription>
            Ingresa tus credenciales para acceder al panel de control
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dni">DNI / Usuario</Label>
              <Input
                id="dni"
                type="text"
                placeholder="Tu DNI o nombre de usuario"
                required
                defaultValue="personal-de-salud"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input id="password" type="password" required defaultValue="password123" />
            </div>
            <Link href="/dashboard" className="block w-full">
              <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">Iniciar Sesión</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
