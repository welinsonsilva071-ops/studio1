
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ChevronDown, X } from "lucide-react";
import type { Tool, Transformations, Adjustments } from "./editor";
import { Icons } from "./icons";
import { AdjustmentsPanel } from "./panels/adjustments-panel";
import { TextPanel } from "./panels/text-panel";
import { StickersPanel } from "./panels/stickers-panel";
import { AiPanel } from "./panels/ai-panel";
import { CropPanel } from "./panels/crop-panel";
import { AudioPanel } from "./panels/audio-panel";
import { FiltersPanel } from "./panels/filters-panel";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface BottomToolbarProps {
  mediaType: string;
  mediaUrl: string;
  setMedia: (url: string, type: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setLoadingMessage: (message: string) => void;
  adjustments: Adjustments;
  setAdjustments: (adjustments: Adjustments) => void;
  transformations: Transformations;
  setTransformations: (transformations: Transformations) => void;
  setFilterClass: (className: string) => void;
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

export function BottomToolbar(props: BottomToolbarProps) {
  const [selectedTool, setSelectedTool] = useState<Tool>('none');
  const isVideo = props.mediaType?.startsWith('video/');
  const availableTools = allTools.filter(tool => !tool.videoOnly || isVideo);

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(currentTool => (currentTool === tool ? 'none' : tool));
  }
  
  const renderPanel = () => {
    switch (selectedTool) {
      case "adjust":
        return <AdjustmentsPanel adjustments={props.adjustments} setAdjustments={props.setAdjustments} />;
      case "text":
        return <TextPanel />;
      case "stickers":
        return <StickersPanel mediaUrl={props.mediaUrl} />;
      case "audio":
        return <AudioPanel {...props} />;
      case "ai":
        return <AiPanel {...props} />;
      case "crop":
        return <CropPanel transformations={props.transformations} setTransformations={props.setTransformations} />;
      case "filters":
        return <FiltersPanel setFilterClass={props.setFilterClass} />;
      default:
        return null;
    }
  };

  const selectedToolLabel = allTools.find(t => t.name === selectedTool)?.label;

  return (
    <TooltipProvider>
      <Sheet open={selectedTool !== 'none'} onOpenChange={(isOpen) => !isOpen && setSelectedTool('none')}>
        <div className="w-full bg-card border-t border-border p-2 shadow-lg-top">
          <ScrollArea className="w-full" orientation="horizontal">
            <div className="flex items-center justify-center gap-2 px-4">
              {availableTools.map((tool) => (
                <Tooltip key={tool.name}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={selectedTool === tool.name ? "secondary" : "ghost"}
                      size="icon"
                      className="h-16 w-16 rounded-lg flex flex-col items-center justify-center gap-1"
                      onClick={() => handleToolSelect(tool.name)}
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
            </div>
          </ScrollArea>
        </div>

        <SheetContent side="bottom" className="h-[60vh] flex flex-col rounded-t-lg">
           <SheetHeader className="flex flex-row items-center justify-between border-b pb-4">
             <SheetTitle className="text-lg">{selectedToolLabel}</SheetTitle>
             <Button variant="ghost" size="icon" onClick={() => setSelectedTool('none')}>
                <X className="h-5 w-5" />
             </Button>
           </SheetHeader>
          <ScrollArea className="flex-1">
            {renderPanel()}
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </TooltipProvider>
  );
}
