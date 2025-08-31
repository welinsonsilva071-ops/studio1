
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { EditorState } from "./editor";


const exportOptions = {
    'video': [
        { value: '1080p_60', label: '1080p 60fps' },
        { value: '1080p_30', label: '1080p 30fps' },
        { value: '720p_60', label: '720p 60fps' },
        { value: '720p_30', label: '720p 30fps' },
        { value: '2k_60', label: '2k 60fps' },
        { value: '2k_30', label: '2k 60fps' },
    ]
};

interface ExportDialogProps {
  children: React.ReactNode;
  editorState: EditorState | null;
}

export function ExportDialog({ children, editorState }: ExportDialogProps) {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const isVideo = editorState?.mediaType?.startsWith('video/');

  const handleExport = async () => {
    if (!editorState?.mediaUrl) {
      toast({ title: "Nenhuma mídia para exportar.", variant: "destructive" });
      return;
    }

    setIsExporting(true);
    toast({ title: "Iniciando exportação...", description: "Isso pode levar alguns momentos." });
    
    // Simulate export process
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // In a real app, this is where the canvas would be rendered with all transformations and filters,
      // and then converted to a blob for download.
      // For now, we download the original (or last AI-processed) media file.
      const link = document.createElement('a');
      link.href = editorState.mediaUrl;
      const fileExtension = editorState.mediaType?.split('/')[1] || 'png';
      link.download = `visioforge-export-${Date.now()}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({ title: "Exportação Concluída", description: "Seu arquivo foi baixado." });
    } catch (error) {
      console.error("Export failed", error);
      toast({ title: "Falha na Exportação", description: "Não foi possível baixar o arquivo.", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };


  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Exportar Mídia</DialogTitle>
          {isVideo ? (
            <DialogDescription>
              Escolha o formato e as configurações desejadas para a exportação.
            </DialogDescription>
          ) : (
             <DialogDescription>
              Sua imagem será exportada com a maior resolução possível.
            </DialogDescription>
          )}
        </DialogHeader>
        {isVideo && (
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="format" className="text-right">
                Qualidade
              </Label>
              <Select defaultValue={'1080p_30'}>
                <SelectTrigger id="format" className="col-span-3">
                  <SelectValue placeholder="Selecione um formato" />
                </SelectTrigger>
                <SelectContent>
                  {exportOptions.video.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Iniciar Exportação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
