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
    imageUrl: string;
}

const stickerExamples: Record<string, string[]> = {
    'Nature': ['leaves', 'mountains', 'trees', 'flowers'],
    'Travel': ['airplane', 'passport', 'camera', 'landmark'],
    'Food': ['pizza', 'sushi', 'coffee', 'ice cream'],
    'Celebration': ['balloons', 'confetti', 'cake', 'gifts'],
    'Animals': ['cat', 'dog', 'lion', 'bird'],
    'default': ['smile', 'heart', 'star', 'thumbs up'],
};

export function StickersPanel({ imageUrl }: StickersPanelProps) {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    const handleSuggestCategories = async () => {
        setIsLoading(true);
        setCategories([]);
        try {
            const result = await suggestStickerCategories({ photoDataUri: imageUrl });
            if (result.categories && result.categories.length > 0) {
                setCategories(result.categories);
                setSelectedCategory(result.categories[0]);
            } else {
                toast({ title: 'No categories suggested.', description: 'Could not find relevant sticker categories.', variant: 'default' });
                setCategories(Object.keys(stickerExamples));
                setSelectedCategory('default');
            }
        } catch (error) {
            console.error('Error suggesting sticker categories:', error);
            toast({ title: 'Error', description: 'Failed to suggest sticker categories.', variant: 'destructive' });
            setCategories(Object.keys(stickerExamples));
            setSelectedCategory('default');
        } finally {
            setIsLoading(false);
        }
    };
    
    const getStickersForCategory = (category: string | null) => {
        if (!category) return [];
        const key = Object.keys(stickerExamples).find(k => category.toLowerCase().includes(k.toLowerCase()));
        return stickerExamples[key || 'default'];
    }

    return (
        <Card className="border-0 shadow-none rounded-none">
            <CardHeader>
                <CardTitle>Stickers</CardTitle>
                <CardDescription>Add fun stickers to your media.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button onClick={handleSuggestCategories} disabled={isLoading} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Suggest Stickers with AI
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
