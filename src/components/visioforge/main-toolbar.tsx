"use client";

import type { Tool } from "./editor";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Icons } from "./icons";

interface MainToolbarProps {
  selectedTool: Tool;
  setSelectedTool: (tool: Tool) => void;
}

const tools: { name: Tool; icon: React.FC<React.SVGProps<SVGSVGElement>>; label: string }[] = [
    { name: 'crop', icon: Icons.crop, label: 'Cortar e Girar' },
    { name: 'adjust', icon: Icons.adjust, label: 'Ajustes' },
    { name: 'filters', icon: Icons.filters, label: 'Filtros' },
    { name: 'text', icon: Icons.text, label: 'Texto' },
    { name: 'stickers', icon: Icons.stickers, label: 'Adesivos' },
    { name: 'audio', icon: Icons.audio, label: 'Áudio' },
    { name: 'ai', icon: Icons.ai, label: 'Magia de IA' },
];

export function MainToolbar({ selectedTool, setSelectedTool }: MainToolbarProps) {
  return (
    <TooltipProvider>
      <nav className="flex items-center justify-center gap-2 p-2 border-t border-border bg-card rounded-t-lg">
        {tools.map((tool) => (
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
    </TooltipProvider>
  );
}
