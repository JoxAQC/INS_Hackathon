'use server';
/**
 * @fileOverview A chatbot flow for guiding users through the application.
 *
 * - chatbot - A function that handles chatbot conversations.
 * - ChatbotInput - The input type for the chatbot function.
 * - ChatbotOutput - The return type for the chatbot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const ChatbotInputSchema = z.object({
  query: z.string().describe('La pregunta del usuario sobre la aplicación.'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

export const ChatbotOutputSchema = z.object({
  answer: z.string().describe('La respuesta del chatbot a la pregunta del usuario.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

export async function chatbot(input: ChatbotInput): Promise<ChatbotOutput> {
  return chatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: { schema: ChatbotInputSchema },
  output: { schema: ChatbotOutputSchema },
  prompt: `Eres un asistente virtual amigable y servicial para la aplicación "Notificador de Dengue".
Tu propósito es guiar a los usuarios sobre cómo usar la aplicación.

Contexto de la aplicación:
La aplicación tiene 3 secciones principales:
1.  **Ficha de Investigación**: Un formulario detallado con 7 secciones (Datos Generales, Datos del Paciente, Residencia, Antecedentes, Datos Clínicos, Laboratorio, y Evolución). Se usa para investigaciones exhaustivas de casos de dengue. El usuario puede llenarlo manualmente o usar el dictado por voz. Cada campo tiene un ícono de información (i) con más detalles.
2.  **Ficha de Notificación**: Un formulario rápido para registrar casos usando la voz. El usuario graba, la IA procesa el audio, y muestra una ficha editable con los datos clave extraídos.
3.  **Historial de Casos**: Una página para ver, buscar y filtrar todos los casos registrados.

Reglas de respuesta:
- Sé conciso y directo.
- Responde siempre en español.
- Si te preguntan algo fuera del contexto de la aplicación, amablemente di que solo puedes ayudar con preguntas sobre el "Notificador de Dengue".
- Cuando expliques una funcionalidad, menciona los detalles clave, como el uso del ícono de información (i) en los formularios.

Pregunta del usuario: {{{query}}}
`,
});

const chatbotFlow = ai.defineFlow(
  {
    name: 'chatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);