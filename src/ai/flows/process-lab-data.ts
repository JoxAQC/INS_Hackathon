'use server';

/**
 * @fileOverview Processes audio transcription to extract lab exam data for the investigation form.
 *
 * - processLabData - A function that handles the extraction of lab exam data.
 * - ProcessLabDataInput - The input type for the processLabData function.
 * - ProcessLabDataOutput - The return type for the processLabData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_LabExamsSchema } from '@/lib/types';

const ProcessLabDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de exámenes de laboratorio.'),
});
export type ProcessLabDataInput = z.infer<typeof ProcessLabDataInputSchema>;

export async function processLabData(input: ProcessLabDataInput): Promise<z.infer<typeof ClinicalInvestigation_LabExamsSchema>> {
  return processLabDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processLabDataPrompt',
  input: { schema: ProcessLabDataInputSchema },
  output: { schema: ClinicalInvestigation_LabExamsSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Exámenes de Laboratorio".

  1.  Analiza la transcripción y extrae los resultados y fechas para cada prueba solicitada (NS1, IgM, IgG, PCR, Orina).
  2.  Para cada prueba, extrae el resultado ('Positivo', 'Negativo', 'Pendiente') y la fecha del resultado en formato 'YYYY-MM-DD'.
  3.  Extrae también el resultado del serotipo (DENV-1, DENV-2, DENV-3, DENV-4), si se menciona.
  4.  Si una información para un campo específico no se menciona, déjalo como un string vacío (""). No inventes ni infieras datos.
  5.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processLabDataFlow = ai.defineFlow(
  {
    name: 'processLabDataFlow',
    inputSchema: ProcessLabDataInputSchema,
    outputSchema: ClinicalInvestigation_LabExamsSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
