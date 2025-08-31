"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export interface Adjustments {
  brightness: number;
  contrast: number;
  saturate: number;
}

interface AdjustmentsPanelProps {
  adjustments: Adjustments;
  setAdjustments: (adjustments: Adjustments) => void;
}

export function AdjustmentsPanel({ adjustments, setAdjustments }: AdjustmentsPanelProps) {
    const handleSliderChange = (key: keyof Adjustments, value: number[]) => {
        setAdjustments({ ...adjustments, [key]: value[0] });
    };

    return (
        <Card className="border-0 shadow-none rounded-none">
            <CardHeader>
                <CardTitle>Adjustments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="brightness">Brightness</Label>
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
                        <Label htmlFor="contrast">Contrast</Label>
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
                        <Label htmlFor="saturate">Saturation</Label>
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
            </CardContent>
        </Card>
    );
}
