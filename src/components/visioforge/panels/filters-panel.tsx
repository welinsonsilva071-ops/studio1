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
  { name: 'Escala de Cinza', className: 'grayscale' },
  { name: 'Sépia', className: 'sepia' },
  { name: 'Inverter', className: 'invert' },
  { name: 'Vintage', className: 'sepia grayscale-[0.5] contrast-[1.2] brightness-[0.9]' },
  { name: 'Lomo', className: 'saturate-150 contrast-125' },
];

export function FiltersPanel({ setFilterClass }: FiltersPanelProps) {
  const [activeFilter, setActiveFilter] = useState('Nenhum');
  
  const applyFilter = (filter: typeof filters[0]) => {
    setFilterClass(filter.className);
    setActiveFilter(filter.name);
  };

  return (
    <Card className="border-0 shadow-none rounded-none">
      <CardHeader>
        <CardTitle>Filtros</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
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
