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
    .describe('The transcription of the voice input about the dengue case.'),
});
export type AnalyzeTranscriptionInput = z.infer<typeof AnalyzeTranscriptionInputSchema>;

const AnalyzeTranscriptionOutputSchema = z.object({
  isSevere: z
    .boolean()
    .describe(
      'Whether or not the transcription indicates a severe dengue case based on keywords.'
    ),
  alertMessage: z
    .string()
    .describe('A message indicating the severity and potential symptoms found.'),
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
  prompt: `You are an AI assistant that analyzes transcriptions of patient descriptions for signs of severe Dengue fever. 

  Based on the transcription, determine if the case is severe.  Pay close attention to keywords such as "bleeding", "abdominal pain", "vomiting", "restlessness", "lethargy", "plasma leakage", or other signs of organ damage or failure.  Set isSevere to true if severe symptoms are present; otherwise, set it to false.
  If the case is severe, provide a detailed alertMessage summarizing the concerning symptoms found in the transcription.  If not severe, indicate that no immediate concerns were detected.

  Transcription: {{{transcription}}}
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
