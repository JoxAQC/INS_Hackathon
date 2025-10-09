'use server';

/**
 * @fileOverview Processes audio transcription to extract epidemiological data for the clinical investigation form.
 *
 * - processEpidemiologicalData - A function that handles the extraction of epidemiological data.
 * - ProcessEpidemiologicalDataInput - The input type for the processEpidemiologicalData function.
 * - ProcessEpidemiologicalDataOutput - The return type for the processEpidemiologicalData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_EpidemiologicalHistorySchema } from '@/lib/types';

const ProcessEpidemiologicalDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de antecedentes epidemiológicos.'),
});
export type ProcessEpidemiologicalDataInput = z.infer<typeof ProcessEpidemiologicalDataInputSchema>;

export async function processEpidemiologicalData(input: ProcessEpidemiologicalDataInput): Promise<z.infer<typeof ClinicalInvestigation_EpidemiologicalHistorySchema>> {
  return processEpidemiologicalDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processEpidemiologicalDataPrompt',
  input: { schema: ProcessEpidemiologicalDataInputSchema },
  output: { schema: ClinicalInvestigation_EpidemiologicalHistorySchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Antecedentes Epidemiológicos" de una ficha de investigación.

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Presta especial atención a las fechas y rangos de fechas. Si se menciona una fecha relativa (por ejemplo, "hoy", "ayer", "hace 3 días"), conviértela a una fecha absoluta en formato 'YYYY-MM-DD' basada en la fecha actual.
  3.  Para el historial de viajes (travel_history), extrae todos los lugares mencionados. Puede ser uno o varios.
  4.  Para los campos de opción (Sí/No), asegúrate de que el valor coincida con el enum.
  5.  Si una información para un campo específico no se menciona, déjalo como un string vacío ("") o un array vacío para el historial de viajes. No inventes ni infieras datos.
  6.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processEpidemiologicalDataFlow = ai.defineFlow(
  {
    name: 'processEpidemiologicalDataFlow',
    inputSchema: ProcessEpidemiologicalDataInputSchema,
    outputSchema: ClinicalInvestigation_EpidemiologicalHistorySchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
