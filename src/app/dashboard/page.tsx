'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Mic, History, ArrowRight } from 'lucide-react';
import Chatbot from '@/components/chatbot';

const features = [
  {
    title: 'Ficha de Investigación',
    description: 'Completa la ficha clínico-epidemiológica detallada por secciones, usando dictado por voz o llenado manual.',
    href: '/dashboard/investigation',
    icon: FileText,
    iconColor: 'text-blue-500',
  },
  {
    title: 'Ficha de Notificación',
    description: 'Registra un nuevo caso de dengue de forma rápida usando tu voz. La IA extraerá los datos clave.',
    href: '/dashboard/notification',
    icon: Mic,
    iconColor: 'text-green-500',
  },
  {
    title: 'Historial de Casos',
    description: 'Revisa, gestiona y actualiza todos los registros de casos de dengue guardados en el sistema.',
    href: '/dashboard/cases',
    icon: History,
    iconColor: 'text-purple-500',
  },
];

export default function DashboardHomePage() {
  return (
    <div className="relative w-full max-w-6xl mx-auto py-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold tracking-tight text-gray-800">Bienvenido al Notificador de Dengue</h1>
        <p className="mt-4 text-lg text-muted-foreground">Tu herramienta inteligente para el monitoreo y reporte de casos de Dengue.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature) => (
          <Card key={feature.title} className="flex flex-col hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <div className="flex justify-center mb-4">
                 <div className={`p-4 rounded-full bg-primary/10 ${feature.iconColor}`}>
                    <feature.icon className="h-10 w-10" />
                 </div>
              </div>
              <CardTitle className="text-center text-xl">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 text-center">
              <CardDescription>{feature.description}</CardDescription>
            </CardContent>
            <CardFooter>
              <Link href={feature.href} className='w-full'>
                <Button className="w-full">
                  Ir a la sección <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
      <Chatbot />
    </div>
  );
}
