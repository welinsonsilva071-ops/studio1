
'use server';

/**
 * @fileOverview Um agente de IA para editar vídeos com base em instruções de texto.
 *
 * - editVideo - Uma função que manipula o processo de edição de vídeo.
 * - EditVideoInput - O tipo de entrada para a função editVideo.
 * - EditVideoOutput - O tipo de retorno para a função editVideo.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as fs from 'fs';
import {Readable} from 'stream';

const EditVideoInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "Um vídeo, como um URI de dados que deve incluir um tipo MIME e usar codificação Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  editInstructions: z
    .string()
    .describe('Uma descrição textual das edições a serem aplicadas ao vídeo.'),
});
export type EditVideoInput = z.infer<typeof EditVideoInputSchema>;

const EditVideoOutputSchema = z.object({
  editedVideoDataUri: z
    .string()
    .describe('O vídeo editado, como um URI de dados.'),
});
export type EditVideoOutput = z.infer<typeof EditVideoOutputSchema>;

export async function editVideo(
  input: EditVideoInput
): Promise<EditVideoOutput> {
  return editVideoFlow(input);
}

const editVideoFlow = ai.defineFlow(
  {
    name: 'editVideoFlow',
    inputSchema: EditVideoInputSchema,
    outputSchema: EditVideoOutputSchema,
  },
  async input => {
    let {operation} = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: [
        {
          text: `Aplique as seguintes edições a este vídeo: ${input.editInstructions}`,
        },
        {
          media: {
            url: input.videoDataUri,
          },
        },
      ],
      config: {
        durationSeconds: 8,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('O modelo não retornou uma operação');
    }

    // Aguarda a conclusão da operação. Isso pode levar algum tempo.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Aguarda 5 segundos antes de verificar novamente.
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('Falha ao gerar o vídeo: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find(p => !!p.media);
    if (!video || !video.media?.url) {
      throw new Error('Falha ao encontrar o vídeo gerado');
    }

    // O URL retornado pela API precisa de uma chave de API para ser acessado.
    // Vamos baixá-lo e convertê-lo em um data URI.
    const fetch = (await import('node-fetch')).default;
    const videoDownloadResponse = await fetch(
      `${video.media.url}&key=${process.env.GEMINI_API_KEY}`
    );
    if (
      !videoDownloadResponse ||
      videoDownloadResponse.status !== 200 ||
      !videoDownloadResponse.body
    ) {
      throw new Error(`Falha ao baixar o vídeo. Status: ${videoDownloadResponse?.status}`);
    }
    
    const videoBuffer = await videoDownloadResponse.arrayBuffer();
    const base64Video = Buffer.from(videoBuffer).toString('base64');
    const contentType = video.media.contentType || 'video/mp4';

    return {
      editedVideoDataUri: `data:${contentType};base64,${base64Video}`,
    };
  }
);
