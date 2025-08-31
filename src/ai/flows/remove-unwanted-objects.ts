'use server';

/**
 * @fileOverview An AI agent to remove unwanted objects from photos or videos.
 *
 * - removeUnwantedObjects - A function that handles the object removal process.
 * - RemoveUnwantedObjectsInput - The input type for the removeUnwantedObjects function.
 * - RemoveUnwantedObjectsOutput - The return type for the removeUnwantedObjects function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RemoveUnwantedObjectsInputSchema = z.object({
  mediaDataUri: z
    .string()
    .describe(
      "A photo or video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  objectDescription: z
    .string()
    .describe('A description of the object to be removed.'),
});
export type RemoveUnwantedObjectsInput = z.infer<typeof RemoveUnwantedObjectsInputSchema>;

const RemoveUnwantedObjectsOutputSchema = z.object({
  cleanedMediaDataUri: z
    .string()
    .describe('The cleaned photo or video with the unwanted object removed.'),
});
export type RemoveUnwantedObjectsOutput = z.infer<typeof RemoveUnwantedObjectsOutputSchema>;

export async function removeUnwantedObjects(
  input: RemoveUnwantedObjectsInput
): Promise<RemoveUnwantedObjectsOutput> {
  return removeUnwantedObjectsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'removeUnwantedObjectsPrompt',
  input: {schema: RemoveUnwantedObjectsInputSchema},
  output: {schema: RemoveUnwantedObjectsOutputSchema},
  prompt: `You are an AI-powered tool that removes unwanted objects from images or videos.

You will receive a media file (image or video) and a description of the object to remove.
Your task is to process the media and remove the specified object, then return the cleaned media.

Media: {{media url=mediaDataUri}}
Object to remove: {{{objectDescription}}}

Ensure the output is a valid data URI.
`,
});

const removeUnwantedObjectsFlow = ai.defineFlow(
  {
    name: 'removeUnwantedObjectsFlow',
    inputSchema: RemoveUnwantedObjectsInputSchema,
    outputSchema: RemoveUnwantedObjectsOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {media: {url: input.mediaDataUri}},
        {text: `Remove the following object: ${input.objectDescription}`},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'], // MUST provide both TEXT and IMAGE, IMAGE only won't work
      },
    });

    if (!media?.url) {
      throw new Error('No cleaned media was returned.');
    }

    return {cleanedMediaDataUri: media.url};
  }
);
