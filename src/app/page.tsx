'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import DengueLogo from '@/components/dengue-logo';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const landingImage = PlaceHolderImages.find(img => img.id === 'landing-background');

  return (
    <div className="relative flex h-screen w-full items-center justify-center">
      {landingImage && (
        <Image
          src={landingImage.imageUrl}
          alt={landingImage.description}
          fill
          className="object-cover"
          data-ai-hint={landingImage.imageHint}
        />
      )}
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative z-10 flex flex-col items-center space-y-8 text-center text-white">
        <div className="mb-4 flex items-center gap-4 rounded-full bg-white/10 p-4 backdrop-blur-sm">
          <DengueLogo className="h-16 w-16 text-white" />
        </div>
        <h1 className="text-5xl font-bold tracking-tight md:text-6xl">
          Bienvenido a Dengue Notifier
        </h1>
        <p className="max-w-2xl text-lg text-gray-200">
          Tu herramienta inteligente para el monitoreo y reporte de casos de Dengue. Registra, analiza y actúa de forma rápida y eficiente.
        </p>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Link href="/dashboard">
            <Button size="lg" className="w-full bg-blue-600 hover:bg-blue-700 text-white sm:w-auto">
              Empezar
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-full border-white text-white hover:bg-white hover:text-black sm:w-auto">
              Iniciar Sesión
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
