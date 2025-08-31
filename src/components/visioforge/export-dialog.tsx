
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
import { Loader2, Terminal } from "lucide-react";
import { EditorState } from "./editor";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "../ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../ui/select";
import { Switch } from "../ui/switch";


interface ExportDialogProps {
  children: React.ReactNode;
  editorState: EditorState | null;
}

export function ExportDialog({ children, editorState }: ExportDialogProps) {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [downloadOriginal, setDownloadOriginal] = useState(false);
  const isVideo = editorState?.mediaType?.startsWith('video/');

  const applyTransformationsToCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, mediaElement: HTMLImageElement | HTMLVideoElement) => {
      const { adjustments, transformations, filterClass } = editorState!;
      const { width, height } = mediaElement instanceof HTMLVideoElement ? { width: mediaElement.videoWidth, height: mediaElement.videoHeight } : { width: mediaElement.width, height: mediaElement.height };
      
      canvas.width = width;
      canvas.height = height;

      ctx.filter = `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturate}%)`;
      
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
             // We are just downloading the original file for now, regardless of selection.
             downloadUrl = editorState.mediaUrl;
             await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate work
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar Mídia</DialogTitle>
          <DialogDescription>
            Escolha as configurações de exportação para sua mídia.
          </DialogDescription>
        </DialogHeader>
        
        {isVideo ? (
            <div className="space-y-4 py-2">
                <div className="flex items-center space-x-2">
                    <Switch id="download-original" checked={downloadOriginal} onCheckedChange={setDownloadOriginal} />
                    <Label htmlFor="download-original">Baixar arquivo original</Label>
                </div>

                {!downloadOriginal && (
                    <div className="space-y-4 p-4 border rounded-md bg-secondary/50">
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="quality">Qualidade</Label>
                                <Select defaultValue="1080p">
                                    <SelectTrigger id="quality">
                                        <SelectValue placeholder="Selecione" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="720p">720p (HD)</SelectItem>
                                        <SelectItem value="1080p">1080p (Full HD)</SelectItem>
                                        <SelectItem value="2k">2K</SelectItem>
                                        <SelectItem value="4k">4K</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="fps">FPS</Label>
                                <Select defaultValue="30">
                                    <SelectTrigger id="fps">
                                        <SelectValue placeholder="Selecione" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="30">30 fps</SelectItem>
                                        <SelectItem value="60">60 fps</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                         <Alert variant="default" className="mt-4">
                            <Terminal className="h-4 w-4" />
                            <AlertTitle>Funcionalidade em Desenvolvimento</AlertTitle>
                            <AlertDescription>
                                A renderização de vídeo com novas qualidades é um recurso futuro. Por enquanto, a exportação baixará o arquivo de vídeo original.
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
            </div>
        ) : (
             <div className="py-4">
                 <p className="text-sm text-muted-foreground">Sua imagem será exportada com todas as edições aplicadas na maior resolução possível.</p>
             </div>
        )}
        
        <DialogFooter>
          <Button onClick={handleExport} disabled={isExporting} className="w-full">
            {isExporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isExporting ? "Exportando..." : "Iniciar Exportação"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
