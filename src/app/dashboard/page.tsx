'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VoiceRecorder from '@/components/voice-recorder';
import RecentCases from '@/components/recent-cases';
import ClinicalInvestigationForm from '@/components/clinical-investigation-form';
import type { DengueCase } from '@/lib/types';
import { MOCK_CASES } from '@/lib/data';

export default function DashboardPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);

  const handleNewCase = (newCase: DengueCase) => {
    setCases((prevCases) => [newCase, ...prevCases]);
  };

  return (
    <Tabs defaultValue="notification" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="notification">Ficha de Notificación</TabsTrigger>
        <TabsTrigger value="investigation">Ficha de Investigación</TabsTrigger>
      </TabsList>
      <TabsContent value="notification">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mt-4">
          <div className="lg:col-span-2">
            <VoiceRecorder onNewCase={handleNewCase} />
          </div>
          <aside className="lg:col-span-1 lg:sticky lg:top-6">
            <RecentCases cases={cases} />
          </aside>
        </div>
      </TabsContent>
      <TabsContent value="investigation">
        <div className="w-full max-w-5xl mx-auto mt-4">
           <ClinicalInvestigationForm />
        </div>
      </TabsContent>
    </Tabs>
  );
}
