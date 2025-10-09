'use server';

/**
 * @fileOverview Processes audio transcription to extract evolution data for the investigation form.
 *
 * - processEvolutionData - A function that handles the extraction of evolution data.
 * - ProcessEvolutionDataInput - The input type for the processEvolutionData function.
 * - ProcessEvolutionDataOutput - The return type for the processEvolutionData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_EvolutionSchema } from '@/lib/types';

const ProcessEvolutionDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de evolución y egreso.'),
});
export type ProcessEvolutionDataInput = z.infer<typeof ProcessEvolutionDataInputSchema>;

export async function processEvolutionData(input: ProcessEvolutionDataInput): Promise<z.infer<typeof ClinicalInvestigation_EvolutionSchema>> {
  return processEvolutionDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processEvolutionDataPrompt',
  input: { schema: ProcessEvolutionDataInputSchema },
  output: { schema: ClinicalInvestigation_EvolutionSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Evolución de Casos Graves y Egreso".

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Presta especial atención a las fechas y conviértelas a formato 'YYYY-MM-DD'.
  3.  Para los campos de opción (Sí/No/Checkbox), asegúrate de que el valor sea el correcto. Si se menciona que fue hospitalizado, 'hospitalizado' debe ser 'true'.
  4.  Si una información para un campo específico no se menciona, déjalo como un string vacío o booleano en 'false'. No inventes ni infieras datos.
  5.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processEvolutionDataFlow = ai.defineFlow(
  {
    name: 'processEvolutionDataFlow',
    inputSchema: ProcessEvolutionDataInputSchema,
    outputSchema: ClinicalInvestigation_EvolutionSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
