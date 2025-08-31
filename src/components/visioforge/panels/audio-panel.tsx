"use client";

import { useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { extractAudio, removeNoise, addBackgroundAudio } from '@/ai/flows/audio-tools';
import { Loader2, Upload } from 'lucide-react';

interface AudioPanelProps {
    mediaUrl: string;
    mediaType: string;
    setMedia: (url: string, type: string) => void;
    setIsLoading: (isLoading: boolean) => void;
    setLoadingMessage: (message: string) => void;
}

export function AudioPanel({ mediaUrl, mediaType, setMedia, setIsLoading, setLoadingMessage }: AudioPanelProps) {
    const { toast } = useToast();
    const [extractedAudio, setExtractedAudio] = useState<string | null>(null);
    const audioInputRef = useRef<HTMLInputElement>(null);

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
            toast({ title: 'Sucesso', description: 'Áudio extraído com sucesso.' });
        } catch (error) {
            console.error('Erro ao extrair áudio:', error);
            toast({ title: 'Erro', description: 'Falha ao extrair o áudio.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveNoise = async () => {
        const audioToProcess = extractedAudio || mediaUrl;
        if (!audioToProcess.startsWith('data:audio/')) {
            toast({ title: 'Ação Inválida', description: 'Remoção de ruído requer uma faixa de áudio.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setLoadingMessage('Removendo ruído do áudio...');
        try {
            const result = await removeNoise({ audio: audioToProcess });
            setExtractedAudio(result.cleanedAudio);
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

        if (!mediaType.startsWith('video/')) {
            toast({ title: 'Ação Inválida', description: 'Áudio externo só pode ser adicionado a vídeos.', variant: 'destructive' });
            return;
        }

        const reader = new FileReader();
        reader.onload = async (e) => {
            const audioDataUri = e.target?.result as string;
            setIsLoading(true);
            setLoadingMessage('Adicionando áudio ao vídeo...');
            try {
                const result = await addBackgroundAudio({ video: mediaUrl, audio: audioDataUri });
                setMedia(result.videoWithAudio, mediaType);
                toast({ title: 'Sucesso', description: 'Áudio adicionado com sucesso.' });
            } catch (error) {
                console.error('Erro ao adicionar áudio:', error);
                toast({ title: 'Erro', description: 'Falha ao adicionar áudio.', variant: 'destructive' });
            } finally {
                setIsLoading(false);
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <Card className="border-0 shadow-none rounded-none">
            <input type="file" ref={audioInputRef} onChange={handleAudioFileChange} className="hidden" accept="audio/*" />
            <CardHeader>
                <CardTitle>Ferramentas de Áudio</CardTitle>
                <CardDescription>Extraia, limpe e adicione áudio à sua mídia.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleExtractAudio} disabled={!mediaType.startsWith('video/')} className="w-full">
                    Extrair Áudio do Vídeo
                </Button>
                <Button onClick={handleRemoveNoise} disabled={!extractedAudio && !mediaType.startsWith('audio/')} className="w-full">
                    Remover Ruído
                </Button>
                <Button onClick={handleAddAudioClick} disabled={!mediaType.startsWith('video/')} variant="outline" className="w-full">
                    <Upload className="mr-2 h-4 w-4" />
                    Adicionar Áudio Externo
                </Button>

                {extractedAudio && (
                    <div className="pt-4">
                        <Label>Áudio Extraído</Label>
                        <audio src={extractedAudio} controls className="w-full mt-2" />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
