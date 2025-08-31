'use server';

/**
 * @fileOverview Provides sticker category suggestions based on the content of a photo.
 *
 * - suggestStickerCategories - A function that suggests sticker categories for a given photo.
 * - SuggestStickerCategoriesInput - The input type for the suggestStickerCategories function.
 * - SuggestStickerCategoriesOutput - The return type for the suggestStickerCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestStickerCategoriesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type SuggestStickerCategoriesInput = z.infer<typeof SuggestStickerCategoriesInputSchema>;

const SuggestStickerCategoriesOutputSchema = z.object({
  categories: z
    .array(z.string())
    .describe('An array of suggested sticker categories.'),
});
export type SuggestStickerCategoriesOutput = z.infer<typeof SuggestStickerCategoriesOutputSchema>;

export async function suggestStickerCategories(
  input: SuggestStickerCategoriesInput
): Promise<SuggestStickerCategoriesOutput> {
  return suggestStickerCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestStickerCategoriesPrompt',
  input: {schema: SuggestStickerCategoriesInputSchema},
  output: {schema: SuggestStickerCategoriesOutputSchema},
  prompt: `Given the following photo, suggest relevant sticker categories:

Photo: {{media url=photoDataUri}}

Categories:`, // The prompt should guide the model to suggest categories.
});

const suggestStickerCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestStickerCategoriesFlow',
    inputSchema: SuggestStickerCategoriesInputSchema,
    outputSchema: SuggestStickerCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
