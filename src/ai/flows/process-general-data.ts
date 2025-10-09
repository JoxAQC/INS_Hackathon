'use server';

/**
 * @fileOverview Processes audio transcription to extract general data for the clinical investigation form.
 *
 * - processGeneralData - A function that handles the extraction of general data.
 * - ProcessGeneralDataInput - The input type for the processGeneralData function.
 * - ProcessGeneralDataOutput - The return type for the processGeneralData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { ClinicalInvestigation_GeneralDataSchema } from '@/lib/types';

const ProcessGeneralDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de datos generales.'),
});
export type ProcessGeneralDataInput = z.infer<typeof ProcessGeneralDataInputSchema>;

export async function processGeneralData(input: ProcessGeneralDataInput): Promise<z.infer<typeof ClinicalInvestigation_GeneralDataSchema>> {
  return processGeneralDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processGeneralDataPrompt',
  input: { schema: ProcessGeneralDataInputSchema },
  output: { schema: ClinicalInvestigation_GeneralDataSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Datos Generales" de una ficha de investigación.

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Presta especial atención a las fechas. Si se menciona una fecha relativa (por ejemplo, "hoy", "ayer", "hace 3 días"), conviértela a una fecha absoluta en formato 'YYYY-MM-DD' basada en la fecha actual.
  3.  Para el campo 'institucion_salud', asegúrate de que el valor coincida con una de las opciones del enum: 'MINSA', 'EsSalud', 'Sanidad PNP', 'Sanidad FA', 'Privados', 'Otro'.
  4.  Si una información para un campo específico no se menciona, déjalo como un string vacío (""). No inventes ni infieras datos.
  5.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processGeneralDataFlow = ai.defineFlow(
  {
    name: 'processGeneralDataFlow',
    inputSchema: ProcessGeneralDataInputSchema,
    outputSchema: ClinicalInvestigation_GeneralDataSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
