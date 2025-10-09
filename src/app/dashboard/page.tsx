'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Mic, History, ArrowRight, Activity } from 'lucide-react';
import Chatbot from '@/components/chatbot';
import Image from 'next/image';

const features = [
  {
    title: 'Ficha de Investigación',
    description: 'Completa la ficha clínico-epidemiológica detallada, usando dictado por voz o llenado manual.',
    href: '/dashboard/investigation',
    icon: FileText,
    iconColor: 'text-blue-500',
    bgColor: 'bg-blue-50',
  },
  {
    title: 'Ficha de Notificación',
    description: 'Registra un nuevo caso de dengue de forma rápida usando tu voz. La IA extraerá los datos clave.',
    href: '/dashboard/notification',
    icon: Mic,
    iconColor: 'text-green-500',
    bgColor: 'bg-green-50',
  },
  {
    title: 'Historial de Casos',
    description: 'Revisa, gestiona y actualiza todos los registros de casos de dengue guardados en el sistema.',
    href: '/dashboard/cases',
    icon: History,
    iconColor: 'text-purple-500',
    bgColor: 'bg-purple-50',
  },
];

export default function DashboardHomePage() {
  return (
    <div className="relative w-full max-w-7xl mx-auto py-8 space-y-12">
      <Card className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg">
         <Image 
            src="https://images.unsplash.com/photo-1579684385127-6ab18a5d7814?w=800&q=80" 
            alt="Fondo de banner médico" 
            layout="fill"
            objectFit="cover"
            className="opacity-20"
        />
        <div className="relative p-8 md:p-12">
            <h1 className="text-4xl font-bold tracking-tight">Bienvenido al Notificador de Dengue</h1>
            <p className="mt-4 text-lg max-w-3xl">
            Tu herramienta inteligente para el monitoreo y reporte de casos de Dengue. Empieza a registrar, analizar y actuar de forma rápida y eficiente.
            </p>
        </div>
      </Card>
      
      <div>
        <h2 className="text-2xl font-semibold mb-6">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature) => (
            <Card key={feature.title} className="flex flex-col hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
                <CardHeader className="flex-row items-center gap-4">
                    <div className={`p-3 rounded-full ${feature.bgColor} ${feature.iconColor}`}>
                        <feature.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                <CardDescription>{feature.description}</CardDescription>
                </CardContent>
                <CardContent>
                <Link href={feature.href} className="w-full">
                    <Button className="w-full">
                    Ir a la sección <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </Link>
                </CardContent>
            </Card>
            ))}
        </div>
      </div>

      <Chatbot />
    </div>
  );
}
