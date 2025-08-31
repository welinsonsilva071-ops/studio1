
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Edit2 } from "lucide-react";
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


interface EditingSidebarProps {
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

export function EditingSidebar(props: EditingSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<Tool>('none');
  const isVideo = props.mediaType?.startsWith('video/');
  const availableTools = allTools.filter(tool => !tool.videoOnly || isVideo);

  const handleToolSelect = (tool: Tool) => {
    if (tool === selectedTool) {
      setSelectedTool('none'); // Deselect if clicking the same tool
    } else {
      setSelectedTool(tool);
      setIsOpen(true); // Open the sidebar if a tool is selected
    }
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
        return (
             <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <Edit2 className="h-10 w-10 text-muted-foreground mb-4" />
                <h3 className="font-semibold">Selecione uma Ferramenta</h3>
                <p className="text-sm text-muted-foreground">
                    Escolha uma das ferramentas ao lado para começar a editar sua mídia.
                </p>
            </div>
        );
    }
  };

  return (
    <TooltipProvider>
      <div className={cn(
          "absolute top-0 right-0 h-full z-20 flex items-center transition-transform duration-300",
          isOpen ? "translate-x-0" : "translate-x-[calc(100%-4rem)]"
      )}>
        <div className="flex flex-col items-center gap-2 bg-card border-l border-t border-b border-border rounded-l-lg h-[calc(100%-4rem)] shadow-lg p-2">
            <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsOpen(!isOpen)}
                className="h-10 w-10"
              >
                {isOpen ? <ChevronRight /> : <ChevronLeft />}
              </Button>
             <ScrollArea className="flex-1">
                <nav className="flex flex-col items-center justify-center gap-2 p-2">
                    {availableTools.map((tool) => (
                    <Tooltip key={tool.name}>
                        <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={cn(
                            "h-14 w-14 rounded-lg flex flex-col items-center justify-center gap-1",
                            selectedTool === tool.name && "bg-primary/20 text-primary hover:bg-primary/25 hover:text-primary"
                            )}
                            onClick={() => handleToolSelect(tool.name)}
                            aria-label={tool.label}
                        >
                            <tool.icon className="h-6 w-6" />
                        </Button>
                        </TooltipTrigger>
                        <TooltipContent side="left">
                        <p>{tool.label}</p>
                        </TooltipContent>
                    </Tooltip>
                    ))}
                </nav>
            </ScrollArea>
        </div>
        <Card className="w-80 h-[calc(100%-4rem)] rounded-l-none rounded-r-lg shadow-lg border-l-0 border-border">
          <ScrollArea className="h-full">
              {renderPanel()}
          </ScrollArea>
        </Card>
      </div>
    </TooltipProvider>
  );
}
