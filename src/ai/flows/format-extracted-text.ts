'use server';

/**
 * @fileOverview Text reformatting AI agent.
 *
 * - formatExtractedText - A function that handles the text formatting process.
 * - FormatExtractedTextInput - The input type for the formatExtractedText function.
 * - FormatExtractedTextOutput - The return type for the formatExtractedText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FormatExtractedTextInputSchema = z.object({
  text: z
    .string()
    .describe('The text extracted from the image that needs formatting.'),
  formattingConstraints: z
    .string()
    .optional()
    .describe('Optional constraints to consider during formatting.'),
});
export type FormatExtractedTextInput = z.infer<typeof FormatExtractedTextInputSchema>;

const FormatExtractedTextOutputSchema = z.object({
  formattedText: z
    .string()
    .describe('The reformatted text, optimized for readability with improved typography, spacing, and line breaks.'),
});
export type FormatExtractedTextOutput = z.infer<typeof FormatExtractedTextOutputSchema>;

export async function formatExtractedText(
  input: FormatExtractedTextInput
): Promise<FormatExtractedTextOutput> {
  return formatExtractedTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'formatExtractedTextPrompt',
  input: {schema: FormatExtractedTextInputSchema},
  output: {schema: FormatExtractedTextOutputSchema},
  prompt: `You are an AI assistant designed to reformat text to improve readability. Consider typography, spacing, and line breaks to present the text clearly.

  Original Text: {{{text}}}

  Formatting Constraints (if any): {{{formattingConstraints}}}

  Reformatted Text:`, // Removed 'Output:' prefix
});

const formatExtractedTextFlow = ai.defineFlow(
  {
    name: 'formatExtractedTextFlow',
    inputSchema: FormatExtractedTextInputSchema,
    outputSchema: FormatExtractedTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
