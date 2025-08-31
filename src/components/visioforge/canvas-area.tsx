"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface CanvasAreaProps {
  mediaUrl: string;
  mediaType: string;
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
  mediaUrl,
  mediaType,
  isLoading,
  loadingMessage,
  filterClass,
  adjustments,
}: CanvasAreaProps) {
  const { brightness, contrast, saturate } = adjustments;

  const mediaStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`,
  };

  return (
    <Card className="relative w-full aspect-video overflow-hidden shadow-2xl bg-card/50 border-2 border-primary/20 p-2 rounded-2xl">
      <div className={cn("relative w-full h-full rounded-lg overflow-hidden", filterClass)} style={mediaStyle}>
        {mediaType.startsWith('image/') && (
          <Image
            src={mediaUrl}
            alt="Editing canvas"
            fill
            className="object-contain"
            data-ai-hint="photo video"
          />
        )}
        {mediaType.startsWith('video/') && (
          <video
            src={mediaUrl}
            controls
            className="w-full h-full object-contain"
          />
        )}
      </div>
      {isLoading && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 backdrop-blur-sm rounded-2xl">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-lg text-primary-foreground">{loadingMessage}</p>
        </div>
      )}
    </Card>
  );
}
