'use server';

/**
 * @fileOverview Processes audio transcription to extract clinical data for the investigation form.
 *
 * - processClinicalData - A function that handles the extraction of clinical data.
 * - ProcessClinicalDataInput - The input type for the processClinicalData function.
 * - ProcessClinicalDataOutput - The return type for the processClinicalData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_ClinicalDataSchema } from '@/lib/types';

const ProcessClinicalDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de datos clínicos.'),
});
export type ProcessClinicalDataInput = z.infer<typeof ProcessClinicalDataInputSchema>;

export async function processClinicalData(input: ProcessClinicalDataInput): Promise<z.infer<typeof ClinicalInvestigation_ClinicalDataSchema>> {
  return processClinicalDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processClinicalDataPrompt',
  input: { schema: ProcessClinicalDataInputSchema },
  output: { schema: ClinicalInvestigation_ClinicalDataSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Datos Clínicos" de una ficha de investigación.

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Presta especial atención a las fechas. Si se menciona una fecha relativa (por ejemplo, "hoy", "ayer", "hace 3 días"), conviértela a una fecha absoluta en formato 'YYYY-MM-DD' basada en la fecha actual.
  3.  Para los signos, síntomas, alarmas y signos de gravedad, que son campos booleanos, establece el valor en 'true' si se menciona explícitamente en la transcripción. Si no se menciona, déjalo como 'false' o no lo incluyas.
  4.  Para la escala de Glasgow, extrae los valores numéricos para cada componente.
  5.  Si una información para un campo de fecha o texto no se menciona, déjalo como un string vacío (""). No inventes ni infieras datos.
  6.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processClinicalDataFlow = ai.defineFlow(
  {
    name: 'processClinicalDataFlow',
    inputSchema: ProcessClinicalDataInputSchema,
    outputSchema: ClinicalInvestigation_ClinicalDataSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
