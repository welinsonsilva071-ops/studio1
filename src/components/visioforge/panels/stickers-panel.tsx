
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { suggestStickerCategories } from '@/ai/flows/suggest-sticker-categories';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface StickersPanelProps {
    mediaUrl: string;
}

const stickerExamples: Record<string, string[]> = {
    'Natureza': ['folhas', 'montanhas', 'árvores', 'flores'],
    'Viagem': ['avião', 'passaporte', 'câmera', 'ponto turístico'],
    'Comida': ['pizza', 'sushi', 'café', 'sorvete'],
    'Comemoração': ['balões', 'confete', 'bolo', 'presentes'],
    'Animais': ['gato', 'cachorro', 'leão', 'pássaro'],
    'padrão': ['sorriso', 'coração', 'estrela', 'joinha'],
};

export function StickersPanel({ mediaUrl }: StickersPanelProps) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const handleSuggestCategories = async () => {
        setIsLoading(true);
        setCategories([]);
        try {
            const result = await suggestStickerCategories({ photoDataUri: mediaUrl });
            if (result.categories && result.categories.length > 0) {
                setCategories(result.categories);
                setSelectedCategory(result.categories[0]);
            } else {
                toast({ title: 'Nenhuma categoria sugerida.', description: 'Não foi possível encontrar categorias de adesivos relevantes.', variant: 'default' });
                setCategories(Object.keys(stickerExamples));
                setSelectedCategory('padrão');
            }
        } catch (error) {
            console.error('Erro ao sugerir categorias de adesivos:', error);
            toast({ title: 'Erro', description: 'Falha ao sugerir categorias de adesivos.', variant: 'destructive' });
            setCategories(Object.keys(stickerExamples));
            setSelectedCategory('padrão');
        } finally {
            setIsLoading(false);
        }
    };
    
    const getStickersForCategory = (category: string | null) => {
        if (!category) return [];
        const key = Object.keys(stickerExamples).find(k => category.toLowerCase().includes(k.toLowerCase()));
        return stickerExamples[key || 'padrão'];
    }

    return (
        <Card className="border-0 shadow-none rounded-none bg-transparent">
            <CardHeader className="px-4 pt-4 pb-2">
                <CardTitle>Adesivos</CardTitle>
                <CardDescription>Adicione adesivos divertidos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <Button onClick={handleSuggestCategories} disabled={isLoading} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Sugerir Adesivos com IA
                </Button>
                
                {categories.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            {categories.map((category) => (
                                <Badge
                                    key={category}
                                    variant={selectedCategory === category ? 'default' : 'secondary'}
                                    className="cursor-pointer"
                                    onClick={() => setSelectedCategory(category)}
                                >
                                    {category}
                                </Badge>
                            ))}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                             {getStickersForCategory(selectedCategory).map((sticker, index) => (
                                <div key={index} className="aspect-square bg-secondary rounded-md p-2 flex items-center justify-center cursor-pointer hover:bg-accent/50 transition-colors">
                                   <Image
                                        src={`https://picsum.photos/100/100?random=${sticker}`}
                                        alt={sticker}
                                        width={80}
                                        height={80}
                                        className="object-contain"
                                        data-ai-hint={sticker}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
