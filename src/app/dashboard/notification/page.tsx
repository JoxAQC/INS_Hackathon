'use client';

import { useState } from 'react';
import VoiceNotificationForm from '@/components/voice-notification-form';
import RecentCases from '@/components/recent-cases';
import type { DengueCase } from '@/lib/types';
import { MOCK_CASES } from '@/lib/data';
import Chatbot from '@/components/chatbot';
import { Card } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function NotificationPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);
  const pageImage = PlaceHolderImages.find(img => img.id === 'notification-banner');

  const handleNewCase = (newCase: DengueCase) => {
    setCases((prevCases) => [newCase, ...prevCases]);
  };

  return (
     <div className="w-full max-w-7xl mx-auto relative space-y-8 py-8">
       {pageImage && (
        <Card className="relative overflow-hidden bg-gradient-to-r from-green-600 to-teal-500 text-white shadow-lg h-48">
          <Image 
              src={pageImage.imageUrl} 
              alt={pageImage.description}
              layout="fill"
              objectFit="cover"
              className="opacity-20"
              data-ai-hint={pageImage.imageHint}
          />
          <div className="relative p-8 md:p-12">
              <h1 className="text-4xl font-bold tracking-tight">Ficha de Notificación Rápida</h1>
              <p className="mt-4 text-lg max-w-3xl">
                Registra un nuevo caso de dengue de forma rápida usando tu voz.
              </p>
          </div>
        </Card>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <VoiceNotificationForm onNewCase={handleNewCase} />
        </div>
        <aside className="lg:col-span-1 lg:sticky lg:top-6">
          <RecentCases cases={cases} />
        </aside>
      </div>
      <Chatbot />
    </div>
  );
}
