'use server';

/**
 * @fileOverview Processes audio transcription to extract patient data for the clinical investigation form.
 *
 * - processPatientData - A function that handles the extraction of patient data.
 * - ProcessPatientDataInput - The input type for the processPatientData function.
 * - ProcessPatientDataOutput - The return type for the processPatientData function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { ClinicalInvestigation_PatientDataSchema } from '@/lib/types';

const ProcessPatientDataInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz para la sección de datos del paciente.'),
});
export type ProcessPatientDataInput = z.infer<typeof ProcessPatientDataInputSchema>;

export async function processPatientData(input: ProcessPatientDataInput): Promise<z.infer<typeof ClinicalInvestigation_PatientDataSchema>> {
  return processPatientDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'processPatientDataPrompt',
  input: { schema: ProcessPatientDataInputSchema },
  output: { schema: ClinicalInvestigation_PatientDataSchema },
  prompt: `Eres un asistente de IA experto en procesar información para formularios de vigilancia epidemiológica.
  Tu tarea es extraer información estructurada de la transcripción de audio para completar la sección "Datos del Paciente" de una ficha de investigación.

  1.  Analiza la transcripción y extrae los valores para cada campo del esquema de salida.
  2.  Presta especial atención a las fechas. Si se menciona una fecha relativa (por ejemplo, "hoy", "ayer", "hace 3 días"), conviértela a una fecha absoluta en formato 'YYYY-MM-DD' basada en la fecha actual.
  3.  Para los campos 'genero' y 'gestante', asegúrate de que el valor coincida con una de las opciones del enum.
  4.  Si una información para un campo específico no se menciona, déjalo como un string vacío (""). No inventes ni infieras datos.
  5.  Toda la respuesta debe ser en español.

  Transcripción a procesar:
  {{{transcription}}}`,
});

const processPatientDataFlow = ai.defineFlow(
  {
    name: 'processPatientDataFlow',
    inputSchema: ProcessPatientDataInputSchema,
    outputSchema: ClinicalInvestigation_PatientDataSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
