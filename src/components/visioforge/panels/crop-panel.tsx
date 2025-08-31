
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Scissors } from 'lucide-react';
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { Transformations } from "../editor";

interface CropPanelProps {
    transformations: Transformations;
    setTransformations: (transformations: Transformations) => void;
}

export function CropPanel({ transformations, setTransformations }: CropPanelProps) {
    const [trimStart, setTrimStart] = useState(0);
    const [trimEnd, setTrimEnd] = useState(100);

    const handleRotate = (degree: number) => {
        setTransformations({
            ...transformations,
            rotate: (transformations.rotate + degree + 360) % 360,
        });
    };

    const handleFlip = (axis: 'x' | 'y') => {
        if (axis === 'x') {
            setTransformations({ ...transformations, scaleX: transformations.scaleX * -1 });
        } else {
            setTransformations({ ...transformations, scaleY: transformations.scaleY * -1 });
        }
    };

    return (
        <Card className="border-0 shadow-none rounded-none bg-transparent">
            <CardHeader className="px-4 pt-4 pb-2">
                <CardTitle>Cortar e Girar</CardTitle>
                <CardDescription>Ajuste o enquadramento e a orientação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-4">
                <div className="space-y-4">
                    <Label>Girar e Virar</Label>
                    <div className="grid grid-cols-4 gap-2">
                        <Button variant="outline" size="icon" aria-label="Girar 90° anti-horário" onClick={() => handleRotate(-90)}><RotateCcw /></Button>
                        <Button variant="outline" size="icon" aria-label="Girar 90° horário" onClick={() => handleRotate(90)}><RotateCw /></Button>
                        <Button variant="outline" size="icon" aria-label="Virar Horizontalmente" onClick={() => handleFlip('x')}><FlipHorizontal /></Button>
                        <Button variant="outline" size="icon" aria-label="Virar Verticalmente" onClick={() => handleFlip('y')}><FlipVertical /></Button>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label>Aparar Vídeo</Label>
                        <Button variant="ghost" size="sm"><Scissors className="mr-2" />Aplicar Corte</Button>
                    </div>
                    <div className="p-4 rounded-md bg-secondary/50 space-y-2">
                         <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Início: {trimStart.toFixed(1)}s</span>
                            <span>Fim: {trimEnd.toFixed(1)}s</span>
                        </div>
                        <Slider
                            min={0}
                            max={100}
                            step={0.1}
                            value={[trimStart, trimEnd]}
                            onValueChange={([start, end]) => {
                                setTrimStart(start);
                                setTrimEnd(end);
                            }}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
