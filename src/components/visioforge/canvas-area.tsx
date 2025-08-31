"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface CanvasAreaProps {
  imageUrl: string;
  isLoading: boolean;
  loadingMessage: string;
  filterClass: string;
  adjustments: {
    brightness: number;
    contrast: number;
    saturate: number;
  };
}

export function CanvasArea({
  imageUrl,
  isLoading,
  loadingMessage,
  filterClass,
  adjustments,
}: CanvasAreaProps) {
  const { brightness, contrast, saturate } = adjustments;

  const imageStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`,
  };

  return (
    <Card className="relative aspect-video max-w-full max-h-full overflow-hidden shadow-2xl bg-card/50">
      <div className={cn("relative w-full h-full", filterClass)} style={imageStyle}>
        <Image
          src={imageUrl}
          alt="Editing canvas"
          fill
          className="object-contain"
          data-ai-hint="photo video"
        />
      </div>
      {isLoading && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-lg text-primary-foreground">{loadingMessage}</p>
        </div>
      )}
    </Card>
  );
}
