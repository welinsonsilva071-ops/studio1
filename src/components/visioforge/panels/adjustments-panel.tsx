
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Adjustments } from "../editor";

interface AdjustmentsPanelProps {
  adjustments: Adjustments;
  setAdjustments: (adjustments: Adjustments) => void;
}

export function AdjustmentsPanel({ adjustments, setAdjustments }: AdjustmentsPanelProps) {
    const handleSliderChange = (key: keyof Omit<Adjustments, 'matrix' | 'gain'>, value: number[]) => {
        setAdjustments({ ...adjustments, [key]: value[0] });
    };
    
    const handleReset = () => {
        setAdjustments({
            ...adjustments, // Keep gain
            brightness: 100,
            contrast: 100,
            saturate: 100,
            blackPoint: 0,
            vignette: 0,
            matrix: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
        });
    }

    return (
        <Card className="border-0 shadow-none rounded-none bg-transparent">
            <CardHeader className="flex flex-row items-center justify-between px-4 pt-4 pb-2">
                <CardTitle>Ajustes</CardTitle>
                <Button variant="ghost" size="sm" onClick={handleReset}>Redefinir</Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-y-6 p-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="brightness">Brilho</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.brightness}%</span>
                    </div>
                    <Slider
                        id="brightness"
                        min={0}
                        max={200}
                        step={1}
                        value={[adjustments.brightness]}
                        onValueChange={(value) => handleSliderChange('brightness', value)}
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="contrast">Contraste</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.contrast}%</span>
                    </div>
                    <Slider
                        id="contrast"
                        min={0}
                        max={200}
                        step={1}
                        value={[adjustments.contrast]}
                        onValueChange={(value) => handleSliderChange('contrast', value)}
                    />
                </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="saturate">Saturação</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.saturate}%</span>
                    </div>
                    <Slider
                        id="saturate"
                        min={0}
                        max={200}
                        step={1}
                        value={[adjustments.saturate]}
                        onValueChange={(value) => handleSliderChange('saturate', value)}
                    />
                </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="blackPoint">Pontos Pretos</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.blackPoint}%</span>
                    </div>
                    <Slider
                        id="blackPoint"
                        min={0}
                        max={100}
                        step={1}
                        value={[adjustments.blackPoint]}
                        onValueChange={(value) => handleSliderChange('blackPoint', value)}
                    />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="vignette">Vinheta</Label>
                        <span className="text-sm text-muted-foreground">{adjustments.vignette}%</span>
                    </div>
                    <Slider
                        id="vignette"
                        min={0}
                        max={100}
                        step={1}
                        value={[adjustments.vignette]}
                        onValueChange={(value) => handleSliderChange('vignette', value)}
                    />
                </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="matrix">Matriz</Label>
                         <span className="text-sm text-muted-foreground">Personalizado</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Controle avançado de cores. (Funcionalidade em desenvolvimento)</p>
                </div>
            </CardContent>
        </Card>
    );
}
