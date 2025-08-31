
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useState } from "react";

interface FiltersPanelProps {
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

export function FiltersPanel({ setFilterClass }: FiltersPanelProps) {
  const [activeFilter, setActiveFilter] = useState('Nenhum');
  
  const applyFilter = (filter: typeof filters[0]) => {
    setFilterClass(filter.className);
    setActiveFilter(filter.name);
  };

  return (
    <Card className="border-0 shadow-none rounded-none bg-transparent">
      <CardHeader className="px-4 pt-4 pb-2">
        <CardTitle>Filtros</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 p-4">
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
            <p className="text-sm text-center font-medium text-muted-foreground group-hover:text-foreground transition-colors">
              {filter.name}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
