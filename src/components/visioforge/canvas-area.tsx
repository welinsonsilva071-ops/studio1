
"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2, PlayCircle, Volume2, VolumeX } from "lucide-react";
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
  const [isMuted, setIsMuted] = useState(false);

  // Setup Web Audio API for gain control
  const setupAudioContext = () => {
    if (audioContextRef.current || !videoRef.current) return;
    
    try {
        const videoElement = videoRef.current;
        // Mute the element so audio is only handled by Web Audio API
        // This MUST be done after user interaction to avoid being blocked by browser policy.
        videoElement.muted = true; 
        
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const gainNode = context.createGain();
        const source = context.createMediaElementSource(videoElement);
        
        source.connect(gainNode);
        gainNode.connect(context.destination);

        audioContextRef.current = context;
        gainNodeRef.current = gainNode;
        sourceNodeRef.current = source;
        
        console.log("AudioContext setup complete.");
        // After setup, immediately apply the current gain/mute state
        applyGain(gain, isMuted, gainNode, context);

    } catch (e) {
        console.error("Web Audio API is not supported or could not be initialized.", e);
        // Fallback to non-muted if setup fails
        if (videoRef.current) videoRef.current.muted = false; 
    }
  };

  const applyGain = (currentGain: number, muted: boolean, gainNode: GainNode | null, audioContext: AudioContext | null) => {
     if (gainNode && audioContext) {
        // Gain is a value from 0 to 200, we map it to 0 to 2 for the audio node.
        const newGainValue = muted ? 0 : currentGain / 100;
        gainNode.gain.setValueAtTime(newGainValue, audioContext.currentTime);
    } else if (videoRef.current) {
        // Fallback if Web Audio API failed or hasn't been initialized
        // HTMLMediaElement.volume is capped between 0 and 1.
        videoRef.current.volume = muted ? 0 : Math.min(currentGain / 100, 1);
    }
  }
  
  // Apply gain changes whenever gain or isMuted state changes
  useEffect(() => {
    applyGain(gain, isMuted, gainNodeRef.current, audioContextRef.current);
  }, [gain, isMuted]);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        // First time playing? Set up audio context.
        if (!audioContextRef.current) {
            setupAudioContext();
        }
        // Resume audio context if it was suspended (e.g. after page was in background)
        if (audioContextRef.current?.state === 'suspended') {
            audioContextRef.current.resume();
        }
        videoRef.current.play();
        setIsPaused(false);
      } else {
        videoRef.current.pause();
        setIsPaused(true);
      }
    }
  };
  
   // Listen to play/pause events on the video element itself to keep UI in sync
  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
        const handlePlay = () => setIsPaused(false);
        const handlePause = () => setIsPaused(true);

        videoElement.addEventListener('play', handlePlay);
        videoElement.addEventListener('pause', handlePause);
        
        // Initial state check
        setIsPaused(videoElement.paused);
        
        return () => {
            videoElement.removeEventListener('play', handlePlay);
            videoElement.removeEventListener('pause', handlePause);
        };
    }
  }, [mediaUrl]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent toggling play/pause
    setIsMuted(current => !current);
  }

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
                playsInline // Important for mobile browsers
                crossOrigin="anonymous"
                className="w-full h-full object-contain transition-transform duration-300"
                style={mediaStyle}
                controlsList="nodownload nofullscreen noremoteplayback"
                disablePictureInPicture
                disableRemotePlayback
            />
            )}
            {mediaType.startsWith('video/') && (
              <>
                {isPaused && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                    <PlayCircle className="h-20 w-20 text-white/70" />
                  </div>
                )}
                <div className="absolute bottom-2 left-2 z-10">
                  <button onClick={toggleMute} className="p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition-colors">
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </button>
                </div>
              </>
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
