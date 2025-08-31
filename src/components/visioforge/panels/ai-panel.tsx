"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { removeUnwantedObjects } from '@/ai/flows/remove-unwanted-objects';

interface AiPanelProps {
    imageUrl: string;
    setImageUrl: (url: string) => void;
    setIsLoading: (isLoading: boolean) => void;
    setLoadingMessage: (message: string) => void;
}

export function AiPanel({ imageUrl, setImageUrl, setIsLoading, setLoadingMessage }: AiPanelProps) {
    const { toast } = useToast();
    const [objectToRemove, setObjectToRemove] = useState('');

    const handleObjectRemoval = async () => {
        if (!objectToRemove) {
            toast({ title: 'Input required', description: 'Please describe the object to remove.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        setLoadingMessage('Removing object with AI...');
        try {
            const result = await removeUnwantedObjects({
                mediaDataUri: imageUrl,
                objectDescription: objectToRemove,
            });
            if (result.cleanedMediaDataUri) {
                setImageUrl(result.cleanedMediaDataUri);
                 toast({ title: 'Success', description: 'Object removed successfully.' });
            } else {
                throw new Error('AI did not return a cleaned image.');
            }
        } catch (error) {
            console.error('Error removing object:', error);
            toast({ title: 'Error', description: 'Failed to remove object.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
            setObjectToRemove('');
        }
    };

    return (
        <Card className="border-0 shadow-none rounded-none">
            <CardHeader>
                <CardTitle>AI Magic Tools</CardTitle>
                <CardDescription>Use AI to enhance your media.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="p-4 border rounded-lg bg-secondary/50">
                    <h3 className="font-semibold mb-2">Object Removal</h3>
                    <div className="space-y-2">
                        <Label htmlFor="object-description">Object to remove</Label>
                        <Input 
                            id="object-description" 
                            placeholder="e.g., 'the person in the red shirt'" 
                            value={objectToRemove}
                            onChange={(e) => setObjectToRemove(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleObjectRemoval} className="w-full mt-4">
                        Remove Object
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
