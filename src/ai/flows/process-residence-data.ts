'use server';

/**
 * @fileOverview Processes audio transcription to extract residence data for the clinical investigation form.
 *
 * - processResidenceData - A function that handles the extraction of residence data.
 * - ProcessResidenceDataInput - The input type for the processResidenceData function.
 * - ProcessResidenceDataOutput - The return type for the processResidenceData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_ResidenceDataSchema, ProcessDataInput, ProcessDataInputSchema } from '@/lib/types';


export async function processResidenceData(input: ProcessDataInput): Promise<z.infer<typeof ClinicalInvestigation_ResidenceDataSchema>> {
  return processResidenceDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processResidenceDataPrompt',
  input: { schema: ProcessDataInputSchema },
  output: { schema: ClinicalInvestigation_ResidenceDataSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Residencia Actual del Paciente" de una ficha de investigación.

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Si una información para un campo específico no se menciona, déjalo como un string vacío (""). No inventes ni infieras datos.
  3.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processResidenceDataFlow = ai.defineFlow(
  {
    name: 'processResidenceDataFlow',
    inputSchema: ProcessDataInputSchema,
    outputSchema: ClinicalInvestigation_ResidenceDataSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
