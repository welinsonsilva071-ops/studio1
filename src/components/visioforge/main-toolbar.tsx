
"use client";

import type { Tool } from "./editor";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Icons } from "./icons";
import React from 'react';
import { ScrollArea, ScrollBar } from "../ui/scroll-area";

interface MainToolbarProps {
  selectedTool: Tool;
  setSelectedTool: (tool: Tool) => void;
  mediaType: string | null;
}

const allTools: { name: Tool; icon: React.FC<React.SVGProps<SVGSVGElement>>; label: string; videoOnly: boolean }[] = [
    { name: 'crop', icon: Icons.crop, label: 'Cortar e Girar', videoOnly: false },
    { name: 'adjust', icon: Icons.adjust, label: 'Ajustes', videoOnly: false },
    { name: 'filters', icon: Icons.filters, label: 'Filtros', videoOnly: false },
    { name: 'text', icon: Icons.text, label: 'Texto', videoOnly: false },
    { name: 'stickers', icon: Icons.stickers, label: 'Adesivos', videoOnly: false },
    { name: 'audio', icon: Icons.audio, label: 'Áudio', videoOnly: true },
    { name: 'ai', icon: Icons.ai, label: 'Magia de IA', videoOnly: false },
];

export function MainToolbar({ selectedTool, setSelectedTool, mediaType }: MainToolbarProps) {
  const isVideo = mediaType?.startsWith('video/');

  const availableTools = allTools.filter(tool => !tool.videoOnly || isVideo);

  return (
    <TooltipProvider>
      <ScrollArea className="w-full whitespace-nowrap">
        <nav className="flex w-max items-center justify-center gap-2 p-2 mx-auto bg-card rounded-lg border-t border-border">
            {availableTools.map((tool) => (
            <Tooltip key={tool.name}>
                <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                    "h-14 w-14 rounded-lg",
                    "flex flex-col items-center justify-center gap-1",
                    selectedTool === tool.name && "bg-primary/20 text-primary hover:bg-primary/25 hover:text-primary"
                    )}
                    onClick={() => setSelectedTool(tool.name)}
                    aria-label={tool.label}
                >
                    <tool.icon className="h-6 w-6" />
                    <span className="text-xs">{tool.label}</span>
                </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                <p>{tool.label}</p>
                </TooltipContent>
            </Tooltip>
            ))}
        </nav>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </TooltipProvider>
  );
}
