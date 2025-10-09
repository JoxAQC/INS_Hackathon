import { config } from 'dotenv';
config();

import '@/ai/flows/voice-based-case-entry.ts';
import '@/ai/flows/ai-driven-severity-alert.ts';
import '@/ai/flows/process-general-data.ts';
import '@/ai/flows/process-patient-data.ts';
import '@/ai/flows/process-residence-data.ts';
import '@/ai/flows/process-epidemiological-data.ts';
import '@/ai/flows/process-clinical-data.ts';
import '@/ai/flows/process-lab-data.ts';
import '@/ai/flows/process-evolution-data.ts';
import '@/ai/flows/chatbot-flow.ts';