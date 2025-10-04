'use server';

/**
 * @fileOverview Analyzes voice transcriptions for keywords indicating severe Dengue symptoms and generates alerts.
 *
 * - analyzeTranscriptionForSeverity - A function that analyzes the transcription and determines the severity.
 * - AnalyzeTranscriptionInput - The input type for the analyzeTranscriptionForSeverity function.
 * - AnalyzeTranscriptionOutput - The return type for the analyzeTranscriptionForSeverity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeTranscriptionInputSchema = z.object({
  transcription: z
    .string()
    .describe('La transcripción de la entrada de voz sobre el caso de dengue.'),
});
export type AnalyzeTranscriptionInput = z.infer<typeof AnalyzeTranscriptionInputSchema>;

const AnalyzeTranscriptionOutputSchema = z.object({
  isSevere: z
    .boolean()
    .describe(
      'Indica si la transcripción sugiere un caso grave de dengue basado en palabras clave.'
    ),
  alertMessage: z
    .string()
    .describe('Un mensaje que indica la gravedad y los posibles síntomas encontrados.'),
});
export type AnalyzeTranscriptionOutput = z.infer<typeof AnalyzeTranscriptionOutputSchema>;

export async function analyzeTranscriptionForSeverity(
  input: AnalyzeTranscriptionInput
): Promise<AnalyzeTranscriptionOutput> {
  return analyzeTranscriptionForSeverityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeTranscriptionForSeverityPrompt',
  input: {schema: AnalyzeTranscriptionInputSchema},
  output: {schema: AnalyzeTranscriptionOutputSchema},
  prompt: `Eres un asistente de IA que analiza transcripciones de descripciones de pacientes para detectar signos de Dengue grave.

  Basado en la transcripción, determina si el caso es grave. Presta mucha atención a palabras clave como "sangrado", "dolor abdominal", "vómitos", "inquietud", "letargo", "fuga de plasma" u otros signos de daño o fallo orgánico. Establece isSevere en true si hay síntomas graves; de lo contrario, establécelo en false.
  Si el caso es grave, proporciona un alertMessage detallado que resuma los síntomas preocupantes encontrados en la transcripción. Si no es grave, indica que no se detectaron preocupaciones inmediatas.
  Toda la respuesta debe ser en español.

  Transcripción: {{{transcription}}}
  `,
});

const analyzeTranscriptionForSeverityFlow = ai.defineFlow(
  {
    name: 'analyzeTranscriptionForSeverityFlow',
    inputSchema: AnalyzeTranscriptionInputSchema,
    outputSchema: AnalyzeTranscriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
