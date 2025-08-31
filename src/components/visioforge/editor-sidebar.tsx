
"use client";

import React, { useState } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import type { Tool, Transformations, Adjustments } from "./editor";
import { Icons } from "./icons";
import { AdjustmentsPanel } from "./panels/adjustments-panel";
import { TextPanel } from "./panels/text-panel";
import { StickersPanel } from "./panels/stickers-panel";
import { AiPanel } from "./panels/ai-panel";
import { CropPanel } from "./panels/crop-panel";
import { AudioPanel } from "./panels/audio-panel";
import { FiltersPanel } from "./panels/filters-panel";
import { Card, CardContent } from '@/components/ui/card';

interface EditorSidebarProps {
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

export function EditorSidebar(props: EditorSidebarProps) {
  const [selectedTool, setSelectedTool] = useState<Tool>('adjust');
  const isVideo = props.mediaType?.startsWith('video/');
  const availableTools = allTools.filter(tool => !tool.videoOnly || isVideo);

  const handleToolSelect = (tool: Tool) => {
    setSelectedTool(currentTool => (currentTool === tool ? 'none' : tool));
  };
  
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

  return (
    <div className="flex h-full">
      <Sidebar collapsible="icon" className="group-data-[collapsible=icon]:border-r">
        <SidebarContent>
          <SidebarMenu>
            {availableTools.map((tool) => (
              <SidebarMenuItem key={tool.name}>
                <SidebarMenuButton
                  isActive={selectedTool === tool.name}
                  onClick={() => handleToolSelect(tool.name)}
                  tooltip={{
                    children: tool.label,
                    className: 'translate-x-2'
                  }}
                  className="justify-center"
                >
                  <tool.icon className="size-5" />
                  <span>{tool.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <div 
        className={cn(
            "transition-all duration-300 ease-in-out",
            selectedTool !== 'none' ? "w-80" : "w-0"
        )}
      >
        {selectedTool !== 'none' && (
             <Card className="h-full w-full border-l border-t-0 border-b-0 border-r-0 rounded-none overflow-y-auto">
                <CardContent className="p-0">
                     {renderPanel()}
                </CardContent>
             </Card>
        )}
      </div>
    </div>
  );
}
