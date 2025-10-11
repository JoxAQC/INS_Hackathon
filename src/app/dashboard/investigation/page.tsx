'use client';

import ClinicalInvestigationForm from '@/components/clinical-investigation-form';
import Chatbot from '@/components/chatbot';
import { Card } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function InvestigationPage() {
  const pageImage = PlaceHolderImages.find(img => img.id === 'investigation-banner');
  return (
    <div className="w-full max-w-6xl mx-auto relative space-y-8 py-8">
       {pageImage && (
        <Card className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg h-48">
          <Image 
              src={pageImage.imageUrl} 
              alt={pageImage.description}
              layout="fill"
              objectFit="cover"
              className="opacity-20"
              data-ai-hint={pageImage.imageHint}
          />
          <div className="relative p-8 md:p-12">
              <h1 className="text-4xl font-bold tracking-tight">Ficha de Investigación</h1>
              <p className="mt-4 text-lg max-w-3xl">
                Completa la ficha clínico-epidemiológica detallada por voz o manualmente.
              </p>
          </div>
        </Card>
      )}
      <ClinicalInvestigationForm />
      <Chatbot />
    </div>
  );
}
