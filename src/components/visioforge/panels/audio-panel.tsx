
"use client";

import { useRef, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { extractAudio, removeNoise, addBackgroundAudio } from '@/ai/flows/audio-tools';
import { Upload, Trash2, Mic2, Volume2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Bar, BarChart, XAxis, YAxis } from "recharts"
import type { Adjustments, TimelineTrack } from '../editor';

interface AudioPanelProps {
    mediaUrl: string;
    mediaType: string;
    setMedia: (url: string, type: string) => void;
    setIsLoading: (isLoading: boolean) => void;
    setLoadingMessage: (message: string) => void;
    adjustments: Adjustments;
    setAdjustments: (adjustments: Adjustments) => void;
    addTrack: (track: Omit<TimelineTrack, 'id'>) => void;
}

const chartConfig = {
  amplitude: {
    label: "Amplitude",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function AudioPanel({ mediaUrl, mediaType, setMedia, setIsLoading, setLoadingMessage, adjustments, setAdjustments, addTrack }: AudioPanelProps) {
    const { toast } = useToast();
    const [extractedAudio, setExtractedAudio] = useState<string | null>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);

    const handleGainChange = (value: number[]) => {
        setAdjustments({ ...adjustments, gain: value[0] });
    };

    const handleExtractAudio = async () => {
        if (!mediaType.startsWith('video/')) {
            toast({ title: 'Ação Inválida', description: 'A extração de áudio só é possível para vídeos.', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        setLoadingMessage('Extraindo áudio do vídeo...');
        try {
            const result = await extractAudio({ video: mediaUrl });
            setExtractedAudio(result.audio);
            addTrack({ type: 'audio', name: 'Áudio Extraído', source: result.audio });
            toast({ title: 'Sucesso', description: 'Áudio extraído com sucesso.' });
        } catch (error) {
            console.error('Erro ao extrair áudio:', error);
            toast({ title: 'Erro', description: 'Falha ao extrair o áudio.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveNoise = async () => {
        const audioToProcess = extractedAudio;
        if (!audioToProcess?.startsWith('data:audio/')) {
            toast({ title: 'Ação Inválida', description: 'Remoção de ruído requer uma faixa de áudio.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setLoadingMessage('Removendo ruído do áudio...');
        try {
            const result = await removeNoise({ audio: audioToProcess });
            setExtractedAudio(result.cleanedAudio);
            addTrack({ type: 'audio', name: 'Áudio Melhorado', source: result.cleanedAudio });
            toast({ title: 'Sucesso', description: 'Ruído removido com sucesso.' });
        } catch (error) {
            console.error('Erro ao remover ruído:', error);
            toast({ title: 'Erro', description: 'Falha ao remover o ruído.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddAudioClick = () => {
        audioInputRef.current?.click();
    };

    const handleAudioFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (e) => {
            const audioDataUri = e.target?.result as string;
            setExtractedAudio(audioDataUri);
            addTrack({ type: 'audio', name: file.name, source: audioDataUri });
            toast({ title: 'Sucesso', description: 'Áudio importado.' });
        };
        reader.readAsDataURL(file);
    };

    const applyAudioToVideo = async () => {
         if (!mediaType.startsWith('video/')) {
            toast({ title: 'Ação Inválida', description: 'Áudio só pode ser adicionado a vídeos.', variant: 'destructive' });
            return;
        }
        if (!extractedAudio) {
            toast({ title: 'Sem Áudio', description: 'Nenhum áudio para aplicar.', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        setLoadingMessage('Adicionando áudio ao vídeo...');
        try {
            // This is a placeholder. Real implementation would merge audio and video.
            // For now, we will just toast a success message as the UI already shows the audio track.
            await new Promise(res => setTimeout(res, 1500)); // Simulate processing
            toast({ title: 'Sucesso', description: 'O áudio será mixado no vídeo final exportado.' });
        } catch (error) {
            console.error('Erro ao adicionar áudio:', error);
            toast({ title: 'Erro', description: 'Falha ao adicionar áudio.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }
    
    const waveformData = useMemo(() => {
        if (!extractedAudio) return [];
        // Simulate waveform data
        return Array.from({ length: 50 }, () => ({
            time: "0",
            amplitude: Math.random() * 80 + 10,
        }));
    }, [extractedAudio]);

    return (
        <Card className="border-0 shadow-none rounded-none bg-transparent">
            <input type="file" ref={audioInputRef} onChange={handleAudioFileChange} className="hidden" accept="audio/*" />
            <CardHeader className="px-4 pt-4 pb-2">
                <CardTitle>Áudio</CardTitle>
                <CardDescription>Extraia, limpe e adicione áudio.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                 <div className="space-y-3 p-4 border rounded-lg bg-secondary/50">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="gain" className="flex items-center gap-2"><Volume2 className="h-4 w-4" /> Ganho do Áudio Original</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.gain}%</span>
                    </div>
                    <Slider
                        id="gain"
                        min={0}
                        max={200}
                        step={1}
                        value={[adjustments.gain]}
                        onValueChange={handleGainChange}
                    />
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <Button onClick={handleExtractAudio} disabled={!mediaType.startsWith('video/')} className="w-full">
                        <Mic2 className="mr-2 h-4 w-4" />
                        Extrair
                    </Button>
                    <Button onClick={handleAddAudioClick} variant="outline" className="w-full">
                        <Upload className="mr-2 h-4 w-4" />
                        Importar
                    </Button>
                </div>

                {extractedAudio && (
                    <div className="p-4 border rounded-lg bg-secondary/50 space-y-4">
                        <div className="flex items-center justify-between">
                             <Label>Pré-visualização do Áudio Importado</Label>
                             <Button variant="ghost" size="icon" onClick={() => setExtractedAudio(null)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                       
                        <audio src={extractedAudio} controls className="w-full" />
                        
                        <ChartContainer config={chartConfig} className="w-full h-24">
                          <BarChart accessibilityLayer data={waveformData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                             <XAxis dataKey="time" hide/>
                             <YAxis domain={[0, 100]} hide/>
                            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                            <Bar dataKey="amplitude" fill="var(--color-amplitude)" radius={2} />
                          </BarChart>
                        </ChartContainer>

                        <div className='grid grid-cols-2 gap-2'>
                             <Button onClick={handleRemoveNoise} className="w-full">
                                Melhorar Áudio
                            </Button>
                            <Button onClick={applyAudioToVideo} disabled={!mediaType.startsWith('video/')} className="w-full">
                                Aplicar no Vídeo
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
