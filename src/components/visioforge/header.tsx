
"use client";

import { Button } from "@/components/ui/button";
import { ExportDialog } from "./export-dialog";
import { Icons } from "./icons";
import { EditorState } from "./editor";
import { SidebarTrigger } from "../ui/sidebar";

interface HeaderProps {
  onUploadClick: () => void;
  editorState: EditorState | null;
}

export function Header({ onUploadClick, editorState }: HeaderProps) {
  return (
    <header className="flex items-center justify-between h-16 px-4 lg:px-6 border-b border-border shrink-0 z-10 bg-background">
      <div className="flex items-center gap-3">
        {editorState?.mediaUrl && <SidebarTrigger />}
        <Icons.logo className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold tracking-tighter">VisioForge</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={onUploadClick}>
          <Icons.export className="mr-2" />
          Carregar Mídia
        </Button>
        <ExportDialog editorState={editorState}>
          <Button disabled={!editorState?.mediaUrl}>
            Exportar
          </Button>
        </ExportDialog>
      </div>
    </header>
  );
}
