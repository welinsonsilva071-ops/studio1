
"use client";

import { Button } from "@/components/ui/button";
import { ExportDialog } from "./export-dialog";
import { Icons } from "./icons";

interface HeaderProps {
  onUploadClick: () => void;
  mediaType: string | null;
}

export function Header({ onUploadClick, mediaType }: HeaderProps) {
  return (
    <header className="flex items-center justify-between h-16 px-4 lg:px-6 border-b border-border shrink-0">
      <div className="flex items-center gap-3">
        <Icons.logo className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tighter">VisioForge</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onUploadClick}>
          <Icons.export className="mr-2" />
          Carregar Mídia
        </Button>
        <ExportDialog mediaType={mediaType}>
          <Button disabled={!mediaType}>
            Exportar
          </Button>
        </ExportDialog>
      </div>
    </header>
  );
}
