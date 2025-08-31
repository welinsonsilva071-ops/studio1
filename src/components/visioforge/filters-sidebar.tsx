
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Icons } from "./icons";

interface FiltersSidebarProps {
  setFilterClass: (className: string) => void;
}

const filters = [
    { name: 'Nenhum', className: '' },
    { name: 'Cinematic', className: 'contrast-125 saturate-110' },
    { name: 'Vintage', className: 'sepia-60 contrast-110 brightness-90 saturate-120' },
    { name: 'Grayscale', className: 'grayscale' },
    { name: 'Sepia', className: 'sepia' },
    { name: 'Invert', className: 'invert' },
    { name: 'Lomo', className: 'saturate-150 contrast-125' },
    { name: 'Noir', className: 'grayscale contrast-150 brightness-90' },
    { name: 'Vivid', className: 'saturate-150 contrast-110' },
    { name: 'Cool', className: 'contrast-110 brightness-110 hue-rotate-[-15deg]' },
    { name: 'Warm', className: 'sepia-40 saturate-120' },
    { name: 'Technicolor', className: 'saturate-200 contrast-150' },
];

export function FiltersSidebar({ setFilterClass }: FiltersSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Nenhum');
  
  const applyFilter = (filter: typeof filters[0]) => {
    setFilterClass(filter.className);
    setActiveFilter(filter.name);
  };

  return (
    <div className={cn(
        "absolute top-1/2 right-0 transform -translate-y-1/2 z-20 flex items-center transition-transform duration-300",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%-3rem)]"
    )}>
      <Button 
        variant="secondary" 
        size="icon" 
        onClick={() => setIsOpen(!isOpen)}
        className="h-16 w-12 rounded-r-none rounded-l-lg shadow-lg border-r-0 border-border z-10"
      >
        <Icons.filters className={cn("h-5 w-5 transition-transform", isOpen && 'rotate-90')} />
      </Button>
      <Card className="w-64 h-[calc(80vh)] rounded-l-none rounded-r-lg shadow-lg border-l-0 border-border">
        <CardHeader className="py-4">
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <ScrollArea className="h-[calc(80vh-4rem)]">
            <CardContent className="grid grid-cols-2 gap-4 p-4">
                {filters.map((filter) => (
                <div
                    key={filter.name}
                    className="space-y-2 cursor-pointer group"
                    onClick={() => applyFilter(filter)}
                >
                    <div
                    className={cn(
                        "relative aspect-square w-full rounded-md overflow-hidden ring-2 ring-transparent group-hover:ring-accent transition-all",
                        activeFilter === filter.name && "ring-primary"
                    )}
                    >
                    <Image
                        src="https://picsum.photos/200/200"
                        alt={filter.name}
                        fill
                        className={cn("object-cover", filter.className)}
                        data-ai-hint="filter effect"
                    />
                    </div>
                    <p className="text-xs text-center font-medium text-muted-foreground group-hover:text-foreground transition-colors truncate">
                    {filter.name}
                    </p>
                </div>
                ))}
            </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
