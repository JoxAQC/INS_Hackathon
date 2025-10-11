'use client';

import Chatbot from '@/components/chatbot';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function RealTimePage() {
  const pageImage = PlaceHolderImages.find(img => img.id === 'real-time-banner');

  return (
    <div className="w-full max-w-7xl mx-auto py-8 space-y-12">
      {pageImage && (
        <Card className="relative overflow-hidden bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg h-48">
          <Image 
              src={pageImage.imageUrl} 
              alt={pageImage.description}
              layout="fill"
              objectFit="cover"
              className="opacity-20"
              data-ai-hint={pageImage.imageHint}
          />
          <div className="relative p-8 md:p-12">
              <h1 className="text-4xl font-bold tracking-tight">Dashboard en Tiempo Real</h1>
              <p className="mt-4 text-lg max-w-3xl">
                Visualiza datos y métricas actualizadas sobre los casos de Dengue.
              </p>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-center h-96 border-2 border-dashed rounded-lg">
          <div className="text-center">
            <h2 className="text-2xl font-semibold">Próximamente</h2>
            <p className="text-muted-foreground mt-2">Esta sección está en desarrollo y pronto estará disponible.</p>
          </div>
      </div>
      
      <Chatbot />
    </div>
  );
}
