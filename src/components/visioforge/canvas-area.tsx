
"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import React, { useRef, useEffect } from 'react';
import { Transformations, Adjustments } from "./editor";

interface CanvasAreaProps {
  mediaUrl: string;
  mediaType: string;
  isLoading: boolean;
  loadingMessage: string;
  filterClass: string;
  adjustments: Adjustments;
  transformations: Transformations;
}

export function CanvasArea({
  mediaUrl,
  mediaType,
  isLoading,
  loadingMessage,
  filterClass,
  adjustments,
  transformations,
}: CanvasAreaProps) {
  const { brightness, contrast, saturate, blackPoint, vignette, gain } = adjustments;
  const { rotate, scaleX, scaleY } = transformations;
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
        // Gain is a percentage (0-200), volume must be between 0 and 1.
        // We cap the volume at 1 to prevent errors.
        videoRef.current.volume = Math.min(gain / 100, 1);
    }
  }, [gain, mediaUrl]);


  const mediaStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`,
    transform: `rotate(${rotate}deg) scaleX(${scaleX}) scaleY(${scaleY})`,
  };

  // The vignette effect is achieved with a pseudo-element on the container
  const vignetteStyle = {
    '--vignette-intensity': `${vignette}%`,
     filter: `brightness(${100 - blackPoint}%)`
  } as React.CSSProperties;
  
  const handleMediaClick = () => {
    // With controls enabled, this might not be necessary, but we'll keep it for now.
    if (mediaType.startsWith('video/') && videoRef.current) {
        if (videoRef.current.paused) {
            videoRef.current.play().catch(e => console.error("Playback failed:", e));
        } else {
            videoRef.current.pause();
        }
    }
  };

  return (
    <Card 
      className="relative w-full h-full flex-1 flex items-center justify-center overflow-hidden shadow-2xl bg-card/50 border-2 border-primary/20 p-2 rounded-2xl"
      style={vignetteStyle}
    >
        <div 
            className={cn(
                "relative w-full h-full rounded-lg overflow-hidden",
                filterClass,
                "before:content-[''] before:absolute before:inset-0 before:z-[1] before:pointer-events-none",
                 vignette > 0 && "before:shadow-[inset_0_0_calc(var(--vignette-intensity)*2px)_calc(var(--vignette-intensity)*1px)_rgba(0,0,0,0.8)]"
            )} 
        >
            {mediaType.startsWith('image/') && (
            <Image
                src={mediaUrl}
                alt="Editing canvas"
                fill
                className="object-contain transition-transform duration-300"
                style={mediaStyle}
                data-ai-hint="photo video"
            />
            )}
            {mediaType.startsWith('video/') && (
            <video
                ref={videoRef}
                key={mediaUrl}
                src={mediaUrl}
                loop
                controls
                autoPlay
                className="w-full h-full object-contain transition-transform duration-300"
                style={mediaStyle}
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
