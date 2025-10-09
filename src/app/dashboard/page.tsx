'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Mic, History, ArrowRight } from 'lucide-react';
import Chatbot from '@/components/chatbot';

const features = [
  {
    title: 'Ficha de Investigación',
    description: 'Completa la ficha clínico-epidemiológica detallada por secciones, usando dictado por voz o llenado manual.',
    href: '/dashboard/investigation',
    icon: FileText,
  },
  {
    title: 'Ficha de Notificación',
    description: 'Registra un nuevo caso de dengue de forma rápida usando tu voz. La IA extraerá los datos clave.',
    href: '/dashboard/notification',
    icon: Mic,
  },
  {
    title: 'Historial de Casos',
    description: 'Revisa, gestiona y actualiza todos los registros de casos de dengue guardados en el sistema.',
    href: '/dashboard/cases',
    icon: History,
  },
];

export default function DashboardHomePage() {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Bienvenido al Notificador de Dengue</h1>
        <p className="mt-4 text-lg text-muted-foreground">Tu herramienta inteligente para el monitoreo y reporte de casos de Dengue.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feature) => (
          <Card key={feature.title} className="flex flex-col">
            <CardHeader className="flex flex-row items-center gap-4">
              <feature.icon className="h-8 w-8 text-primary" />
              <CardTitle>{feature.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <CardDescription>{feature.description}</CardDescription>
            </CardContent>
            <div className="p-6 pt-0">
              <Link href={feature.href}>
                <Button className="w-full">
                  Ir a {feature.title} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
      <Chatbot />
    </div>
  );
}