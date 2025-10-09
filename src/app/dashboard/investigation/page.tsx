'use client';

import ClinicalInvestigationForm from '@/components/clinical-investigation-form';
import Chatbot from '@/components/chatbot';

export default function InvestigationPage() {
  return (
    <div className="w-full max-w-5xl mx-auto relative">
      <ClinicalInvestigationForm />
      <Chatbot />
    </div>
  );
}