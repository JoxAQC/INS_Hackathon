'use client';

import { useState } from 'react';
import VoiceRecorder from '@/components/voice-recorder';
import RecentCases from '@/components/recent-cases';
import type { DengueCase } from '@/lib/types';
import { MOCK_CASES } from '@/lib/data';
import Chatbot from '@/components/chatbot';

export default function NotificationPage() {
  const [cases, setCases] = useState<DengueCase[]>(MOCK_CASES);

  const handleNewCase = (newCase: DengueCase) => {
    setCases((prevCases) => [newCase, ...prevCases]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mt-4">
      <div className="lg:col-span-2">
        <VoiceRecorder onNewCase={handleNewCase} />
      </div>
      <aside className="lg:col-span-1 lg:sticky lg:top-6">
        <RecentCases cases={cases} />
      </aside>
      <Chatbot />
    </div>
  );
}