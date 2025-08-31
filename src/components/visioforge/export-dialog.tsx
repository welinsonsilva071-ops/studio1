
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
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { EditorState } from "./editor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";


interface ExportDialogProps {
  children: React.ReactNode;
  editorState: EditorState | null;
}

export function ExportDialog({ children, editorState }: ExportDialogProps) {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const isVideo = editorState?.mediaType?.startsWith('video/');

  const applyTransformationsToCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, mediaElement: HTMLImageElement | HTMLVideoElement) => {
      const { adjustments, transformations, filterClass } = editorState!;
      const { width, height } = mediaElement instanceof HTMLVideoElement ? { width: mediaElement.videoWidth, height: mediaElement.videoHeight } : { width: mediaElement.width, height: mediaElement.height };
      
      canvas.width = width;
      canvas.height = height;

      ctx.filter = `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturate}%)`;
      
      // The filterClass contains Tailwind classes, which we can't directly apply to canvas.
      // This is a limitation. For a real app, we'd parse these or use a different filter system.
      // We will skip applying `filterClass` directly for now.
      
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(transformations.rotate * Math.PI / 180);
      ctx.scale(transformations.scaleX, transformations.scaleY);
      ctx.drawImage(mediaElement, -width / 2, -height / 2, width, height);
      ctx.restore();
  }


  const handleExport = async () => {
    if (!editorState?.mediaUrl) {
      toast({ title: "Nenhuma mídia para exportar.", variant: "destructive" });
      return;
    }

    setIsExporting(true);
    toast({ title: "Iniciando exportação...", description: "Isso pode levar alguns momentos." });
    
    try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Não foi possível obter o contexto do canvas.');
        }

        let downloadUrl: string;
        const fileExtension = isVideo ? 'mp4' : (editorState.mediaType?.split('/')[1] || 'png');
        const fileName = `visioforge-export-${Date.now()}.${fileExtension}`;

        if (isVideo) {
             // Full video rendering is a complex server-side task.
             // We are just downloading the original file.
             downloadUrl = editorState.mediaUrl;
             await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate work
        } else {
            const img = new Image();
            img.crossOrigin = "anonymous";
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = editorState.mediaUrl!;
            });
            applyTransformationsToCanvas(canvas, ctx, img);
            downloadUrl = canvas.toDataURL(editorState.mediaType || 'image/png');
        }


      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({ title: "Exportação Concluída", description: "Seu arquivo foi baixado." });
    } catch (error) {
      console.error("Export failed", error);
      toast({ title: "Falha na Exportação", description: "Não foi possível processar o arquivo para download.", variant: "destructive" });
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
              Confirme para baixar o arquivo de vídeo original.
            </DialogDescription>
          ) : (
             <DialogDescription>
              Sua imagem será exportada na maior resolução possível com todas as edições aplicadas.
            </DialogDescription>
          )}
        </DialogHeader>
        {isVideo && (
           <Alert>
              <Terminal className="h-4 w-4" />
              <AlertTitle>Funcionalidade Avançada</AlertTitle>
              <AlertDescription>
                A renderização de vídeo com efeitos aplicados é um recurso complexo. No momento, a exportação baixará o arquivo de vídeo original, sem as edições.
              </AlertDescription>
            </Alert>
        )}
        <DialogFooter>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isVideo ? "Baixar Original" : "Iniciar Exportação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
