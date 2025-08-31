
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { removeUnwantedObjects } from '@/ai/flows/remove-unwanted-objects';

interface AiPanelProps {
    mediaUrl: string;
    setMedia: (url: string, type: string) => void;
    setIsLoading: (isLoading: boolean) => void;
    setLoadingMessage: (message: string) => void;
}

export function AiPanel({ mediaUrl, setMedia, setIsLoading, setLoadingMessage }: AiPanelProps) {
    const { toast } = useToast();
    const [objectToRemove, setObjectToRemove] = useState('');

    const handleObjectRemoval = async () => {
        if (!objectToRemove) {
            toast({ title: 'Entrada necessária', description: 'Por favor, descreva o objeto a ser removido.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setLoadingMessage('Removendo objeto com IA...');
        try {
            const result = await removeUnwantedObjects({
                mediaDataUri: mediaUrl,
                objectDescription: objectToRemove,
            });
            if (result.cleanedMediaDataUri) {
                setMedia(result.cleanedMediaDataUri, 'image/png');
                 toast({ title: 'Sucesso', description: 'Objeto removido com sucesso.' });
            } else {
                throw new Error('A IA não retornou uma imagem limpa.');
            }
        } catch (error) {
            console.error('Erro ao remover objeto:', error);
            toast({ title: 'Erro', description: 'Falha ao remover o objeto.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
            setObjectToRemove('');
        }
    };

    return (
        <Card className="border-0 shadow-none rounded-none bg-transparent">
            <CardHeader className="px-4 pt-4 pb-2">
                <CardTitle>Magia de IA</CardTitle>
                <CardDescription>Use a IA para aprimorar sua mídia.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="p-4 border rounded-lg bg-secondary/50">
                    <h3 className="font-semibold mb-2">Remoção de Objetos</h3>
                    <div className="space-y-2">
                        <Label htmlFor="object-description">Objeto a remover</Label>
                        <Input 
                            id="object-description" 
                            placeholder="ex: 'a pessoa de camisa vermelha'" 
                            value={objectToRemove}
                            onChange={(e) => setObjectToRemove(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleObjectRemoval} className="w-full mt-4">
                        Remover Objeto
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
