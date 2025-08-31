
"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2, PlayCircle } from "lucide-react";
import React, { useRef, useEffect, useState } from 'react';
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
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const [isPaused, setIsPaused] = useState(true);

  // Setup Web Audio API for gain control
  useEffect(() => {
    if (mediaType.startsWith('video/') && videoRef.current) {
        const videoElement = videoRef.current;

        const setupAudioContext = () => {
            // Ensure we don't create multiple contexts
            if (!audioContextRef.current) {
                try {
                    const context = new (window.AudioContext || (window as any).webkitAudioContext)();
                    const gainNode = context.createGain();
                    const source = context.createMediaElementSource(videoElement);
                    source.connect(gainNode);
                    gainNode.connect(context.destination);

                    audioContextRef.current = context;
                    gainNodeRef.current = gainNode;
                    sourceNodeRef.current = source;
                    
                    // The video element must be muted to allow the AudioContext to control the volume.
                    videoElement.muted = true;
                } catch (e) {
                    console.error("Web Audio API is not supported or could not be initialized.", e);
                    videoElement.muted = false; 
                }
            }
        };
        
        const handlePlay = () => {
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
            if (!audioContextRef.current) {
                setupAudioContext();
            }
            setIsPaused(false);
        };
        
        const handlePause = () => {
            setIsPaused(true);
        };

        videoElement.addEventListener('play', handlePlay);
        videoElement.addEventListener('pause', handlePause);
        
        // Initial state check
        if (!videoElement.paused) {
          handlePlay();
        }

        return () => {
            videoElement.removeEventListener('play', handlePlay);
            videoElement.removeEventListener('pause', handlePause);
            if(audioContextRef.current) {
                audioContextRef.current.close().catch(e => console.error("Error closing AudioContext:", e));
                audioContextRef.current = null;
            }
        };
    }
  }, [mediaUrl, mediaType]);
  
  // Apply gain changes
  useEffect(() => {
    if (gainNodeRef.current) {
        // Gain is a value from 0 to 200, we map it to 0 to 2 for the audio node.
        gainNodeRef.current.gain.value = gain / 100;
    } else if (videoRef.current) {
        // Fallback if Web Audio API failed or hasn't been initialized
        // HTMLMediaElement.volume is capped between 0 and 1.
        videoRef.current.volume = Math.min(gain / 100, 1);
    }
  }, [gain]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  const mediaStyle = {
    filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`,
    transform: `rotate(${rotate}deg) scaleX(${scaleX}) scaleY(${scaleY})`,
  };

  const vignetteStyle = {
    '--vignette-intensity': `${vignette}%`,
     filter: `brightness(${100 - blackPoint}%)`
  } as React.CSSProperties;
  
  return (
    <Card 
      className="relative w-full h-full flex-1 flex items-center justify-center overflow-hidden shadow-2xl bg-card/50 border-2 border-primary/20 p-2 rounded-2xl"
      style={vignetteStyle}
      onClick={mediaType.startsWith('video/') ? togglePlayPause : undefined}
    >
        <div 
            className={cn(
                "relative w-full h-full rounded-lg overflow-hidden",
                filterClass,
                 mediaType.startsWith('video/') && "cursor-pointer",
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
                autoPlay={false} // Start paused to allow user interaction first
                crossOrigin="anonymous"
                className="w-full h-full object-contain transition-transform duration-300"
                style={mediaStyle}
                controlsList="nodownload nofullscreen noremoteplayback"
                disablePictureInPicture
                disableRemotePlayback
            />
            )}
             {mediaType.startsWith('video/') && isPaused && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                <PlayCircle className="h-20 w-20 text-white/70" />
              </div>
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
