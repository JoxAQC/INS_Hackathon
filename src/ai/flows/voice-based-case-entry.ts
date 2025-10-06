'use server';

/**
 * @fileOverview Records new Dengue cases using voice input and extracts structured medical data.
 *
 * - recordDengueCase - A function that handles the recording and processing of Dengue cases.
 * - RecordDengueCaseInput - The input type for the recordDengueCase function.
 * - RecordDengueCaseOutput - The return type for the recordDengueCase function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { MedicalRecordSchema } from '@/lib/types';

const RecordDengueCaseInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio recording of the Dengue case details, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type RecordDengueCaseInput = z.infer<typeof RecordDengueCaseInputSchema>;

const RecordDengueCaseOutputSchema = z.object({
  transcription: z.string().describe('The transcribed text from the audio recording.'),
  medicalRecord: MedicalRecordSchema.optional().describe('The structured medical record extracted from the transcription.'),
});
export type RecordDengueCaseOutput = z.infer<typeof RecordDengueCaseOutputSchema>;

export async function recordDengueCase(input: RecordDengueCaseInput): Promise<RecordDengueCaseOutput> {
  return recordDengueCaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recordDengueCasePrompt',
  input: { schema: RecordDengueCaseInputSchema },
  output: { schema: RecordDengueCaseOutputSchema },
  prompt: `You are an expert medical assistant AI. Your task is to transcribe the provided audio and then extract structured information to fill out a medical record for a Dengue case.

  1.  First, transcribe the entire audio recording. The language is Spanish.
  2.  Second, based on the transcription, meticulously fill out the fields in the 'medicalRecord' JSON object.
  3.  Pay close attention to dates. If a relative date is mentioned (e.g., "hoy", "ayer", "hace 3 días"), convert it to an absolute date in 'YYYY-MM-DD' format based on the current date.
  4.  If a piece of information for a specific field is not mentioned in the audio, leave the field as an empty string (""). Do not invent or infer data.
  5.  The entire output, including the transcription and the JSON fields, must be in Spanish.

  Audio to process:
  {{media url=audioDataUri}}`,
});

const recordDengueCaseFlow = ai.defineFlow(
  {
    name: 'recordDengueCaseFlow',
    inputSchema: RecordDengueCaseInputSchema,
    outputSchema: RecordDengueCaseOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
