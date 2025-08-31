'use server';

/**
 * @fileOverview AI agents for audio processing.
 *
 * - extractAudio: Extracts audio from a video file.
 * - removeNoise: Removes background noise from an audio file.
 * - addBackgroundAudio: Adds background audio to a video file.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import wav from 'wav';

// Common Schemas
const MediaDataUriSchema = z.string().describe("A media file (video or audio) as a data URI. Expected format: 'data:<mimetype>;base64,<encoded_data>'.");
const AudioDataUriSchema = z.string().describe("An audio file as a data URI. Expected format: 'data:audio/<mimetype>;base64,<encoded_data>'.");
const VideoDataUriSchema = z.string().describe("A video file as a data URI. Expected format: 'data:video/<mimetype>;base64,<encoded_data>'.");

// Extract Audio
export const ExtractAudioInputSchema = z.object({ video: VideoDataUriSchema });
export type ExtractAudioInput = z.infer<typeof ExtractAudioInputSchema>;
export const ExtractAudioOutputSchema = z.object({ audio: AudioDataUriSchema });
export type ExtractAudioOutput = z.infer<typeof ExtractAudioOutputSchema>;

export async function extractAudio(input: ExtractAudioInput): Promise<ExtractAudioOutput> {
  return extractAudioFlow(input);
}

const extractAudioFlow = ai.defineFlow(
  {
    name: 'extractAudioFlow',
    inputSchema: ExtractAudioInputSchema,
    outputSchema: ExtractAudioOutputSchema,
  },
  async ({ video }) => {
    // This is a placeholder for a real implementation.
    // In a real scenario, you'd use a library like ffmpeg to extract the audio.
    // For now, we will simulate by creating a silent audio track.
    
    const { media } = await ai.generate({
        model: 'googleai/gemini-2.5-flash-preview-tts',
        config: {
            responseModalities: ['AUDIO'],
        },
        prompt: "silence",
    });

    if (!media) {
        throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
    );
      
    return {
      audio: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);


// Remove Noise
export const RemoveNoiseInputSchema = z.object({ audio: AudioDataUriSchema });
export type RemoveNoiseInput = z.infer<typeof RemoveNoiseInputSchema>;
export const RemoveNoiseOutputSchema = z.object({ cleanedAudio: AudioDataUriSchema });
export type RemoveNoiseOutput = z.infer<typeof RemoveNoiseOutputSchema>;

export async function removeNoise(input: RemoveNoiseInput): Promise<RemoveNoiseOutput> {
    return removeNoiseFlow(input);
}

const removeNoiseFlow = ai.defineFlow({
    name: 'removeNoiseFlow',
    inputSchema: RemoveNoiseInputSchema,
    outputSchema: RemoveNoiseOutputSchema,
}, async ({ audio }) => {
    // Placeholder for actual noise removal logic
    // This would typically involve a dedicated audio processing model or library
    return { cleanedAudio: audio };
});


// Add Background Audio
export const AddBackgroundAudioInputSchema = z.object({
  video: VideoDataUriSchema,
  audio: AudioDataUriSchema,
});
export type AddBackgroundAudioInput = z.infer<typeof AddBackgroundAudioInputSchema>;
export const AddBackgroundAudioOutputSchema = z.object({
  videoWithAudio: VideoDataUriSchema,
});
export type AddBackgroundAudioOutput = z.infer<typeof AddBackgroundAudioOutputSchema>;

export async function addBackgroundAudio(input: AddBackgroundAudioInput): Promise<AddBackgroundAudioOutput> {
    return addBackgroundAudioFlow(input);
}

const addBackgroundAudioFlow = ai.defineFlow({
    name: 'addBackgroundAudioFlow',
    inputSchema: AddBackgroundAudioInputSchema,
    outputSchema: AddBackgroundAudioOutputSchema,
}, async ({ video, audio }) => {
    // Placeholder for actual audio mixing logic
    // This would use a library like ffmpeg to combine the video and new audio track.
    return { videoWithAudio: video };
});


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
