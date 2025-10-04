'use server';

/**
 * @fileOverview Records new Dengue cases using voice input.
 *
 * - recordDengueCase - A function that handles the recording of Dengue cases via voice input.
 * - RecordDengueCaseInput - The input type for the recordDengueCase function.
 * - RecordDengueCaseOutput - The return type for the recordDengueCase function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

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
});
export type RecordDengueCaseOutput = z.infer<typeof RecordDengueCaseOutputSchema>;

export async function recordDengueCase(input: RecordDengueCaseInput): Promise<RecordDengueCaseOutput> {
  return recordDengueCaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recordDengueCasePrompt',
  input: {schema: RecordDengueCaseInputSchema},
  output: {schema: RecordDengueCaseOutputSchema},
  prompt: `Transcribe the following audio recording of a Dengue case:

{{media url=audioDataUri}}`,
});

const recordDengueCaseFlow = ai.defineFlow(
  {
    name: 'recordDengueCaseFlow',
    inputSchema: RecordDengueCaseInputSchema,
    outputSchema: RecordDengueCaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
