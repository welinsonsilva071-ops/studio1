
"use client";

import type { Tool, Transformations } from "./editor";
import type { Adjustments } from "./panels/adjustments-panel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AdjustmentsPanel } from "./panels/adjustments-panel";
import { FiltersPanel } from "./panels/filters-panel";
import { TextPanel } from "./panels/text-panel";
import { StickersPanel } from "./panels/stickers-panel";
import { AiPanel } from "./panels/ai-panel";
import { CropPanel } from "./panels/crop-panel";
import { AudioPanel } from "./panels/audio-panel";
import { Card } from "../ui/card";

interface PropertiesSidebarProps {
  selectedTool: Tool;
  setMedia: (url: string, type: string) => void;
  mediaUrl: string;
  mediaType: string;
  setIsLoading: (isLoading: boolean) => void;
  setLoadingMessage: (message: string) => void;
  setFilterClass: (className: string) => void;
  adjustments: Adjustments;
  setAdjustments: (adjustments: Adjustments) => void;
  transformations: Transformations;
  setTransformations: (transformations: Transformations) => void;
}

export function PropertiesSidebar(props: PropertiesSidebarProps) {
  const renderPanel = () => {
    switch (props.selectedTool) {
      case "adjust":
        return <AdjustmentsPanel adjustments={props.adjustments} setAdjustments={props.setAdjustments} />;
      case "filters":
        return <FiltersPanel setFilterClass={props.setFilterClass} />;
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
      default:
        return null;
    }
  };
  
  const isAudioPanelVisible = props.mediaType?.startsWith('video/');

  return (
    <Card className="w-full border-x-0 border-b-0 rounded-t-lg border-border">
      <ScrollArea className="h-full max-h-72 w-full">
        {props.selectedTool === 'audio' && !isAudioPanelVisible ? (
             <div className="p-4 text-center text-muted-foreground">
                A ferramenta de áudio está disponível apenas para vídeos.
              </div>
        ) : renderPanel()}
      </ScrollArea>
    </Card>
  );
}
