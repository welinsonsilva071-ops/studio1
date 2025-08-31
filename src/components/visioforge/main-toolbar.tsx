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
    { name: 'crop', icon: Icons.crop, label: 'Crop & Rotate' },
    { name: 'adjust', icon: Icons.adjust, label: 'Adjustments' },
    { name: 'filters', icon: Icons.filters, label: 'Filters' },
    { name: 'text', icon: Icons.text, label: 'Text' },
    { name: 'stickers', icon: Icons.stickers, label: 'Stickers' },
    { name: 'ai', icon: Icons.ai, label: 'AI Magic' },
];

export function MainToolbar({ selectedTool, setSelectedTool }: MainToolbarProps) {
  return (
    <TooltipProvider>
      <nav className="flex flex-col items-center gap-2 p-3 border-r border-border bg-card">
        {tools.map((tool) => (
          <Tooltip key={tool.name}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-12 w-12 rounded-lg",
                  selectedTool === tool.name && "bg-primary/20 text-primary hover:bg-primary/25 hover:text-primary"
                )}
                onClick={() => setSelectedTool(tool.name)}
                aria-label={tool.label}
              >
                <tool.icon className="h-6 w-6" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>{tool.label}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </nav>
    </TooltipProvider>
  );
}
