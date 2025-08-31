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
        {text: `Perform an inpainting task on this image. The user wants to remove an object. The description of the object to remove is: '${input.objectDescription}'. Please identify the object, remove it, and fill the space with a plausible background that matches the surrounding area.`},
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('No cleaned media was returned.');
    }

    return {cleanedMediaDataUri: media.url};
  }
);
