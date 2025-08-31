"use client";

import type { Tool } from "./editor";
import type { Adjustments } from "./panels/adjustments-panel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AdjustmentsPanel } from "./panels/adjustments-panel";
import { FiltersPanel } from "./panels/filters-panel";
import { TextPanel } from "./panels/text-panel";
import { StickersPanel } from "./panels/stickers-panel";
import { AiPanel } from "./panels/ai-panel";

interface PropertiesSidebarProps {
  selectedTool: Tool;
  setImageUrl: (url: string) => void;
  imageUrl: string;
  setIsLoading: (isLoading: boolean) => void;
  setLoadingMessage: (message: string) => void;
  setFilterClass: (className: string) => void;
  adjustments: Adjustments;
  setAdjustments: (adjustments: Adjustments) => void;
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
        return <StickersPanel {...props} />;
      case "ai":
        return <AiPanel {...props} />;
      case "crop":
        return <div className="p-4"><p className="text-muted-foreground">Os controles de Cortar e Girar estariam aqui.</p></div>;
      default:
        return null;
    }
  };

  return (
    <aside className="w-80 border-l border-border bg-card shrink-0">
      <ScrollArea className="h-full w-full">
        {renderPanel()}
      </ScrollArea>
    </aside>
  );
}
