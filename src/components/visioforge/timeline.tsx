
"use client";

import React from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { TimelineTrack } from './editor';
import { Film, Music, Wand2 } from 'lucide-react';

interface TimelineProps {
  tracks: TimelineTrack[];
}

const trackTypeStyles: Record<TimelineTrack['type'], { icon: React.FC<any>, color: string }> = {
    video: { icon: Film, color: 'bg-rose-500/80' },
    image: { icon: Film, color: 'bg-rose-500/80' },
    audio: { icon: Music, color: 'bg-teal-500/80' },
    filter: { icon: Wand2, color: 'bg-amber-500/80' },
};

export function Timeline({ tracks }: TimelineProps) {
  if (tracks.length === 0) {
    return (
        <div className="flex-1 bg-secondary/30 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">A linha do tempo aparecerá aqui.</p>
        </div>
    )
  }

  return (
    <ScrollArea className="flex-1 bg-secondary/30 whitespace-nowrap">
      <div className="p-4 space-y-2" style={{ minWidth: '1000px' }}>
        {tracks.map((track) => {
          const style = trackTypeStyles[track.type];
          const Icon = style.icon;
          return (
            <div key={track.id} className="h-10 flex items-center rounded-md text-white px-3" >
                <div className={cn("h-full w-full flex items-center gap-3 rounded-md px-3", style.color)}>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="text-sm font-medium truncate">{track.name}</span>
                </div>
            </div>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
