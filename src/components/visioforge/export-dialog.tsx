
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
import { Label } from "../ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../ui/select";
import { Switch } from "../ui/switch";
import { editVideo } from "@/ai/flows/edit-video";


interface ExportDialogProps {
  children: React.ReactNode;
  editorState: EditorState | null;
}

export function ExportDialog({ children, editorState }: ExportDialogProps) {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [downloadOriginal, setDownloadOriginal] = useState(false);
  const [quality, setQuality] = useState("1080p");
  const [fps, setFps] = useState("30");

  const isVideo = editorState?.mediaType?.startsWith('video/');

  const applyTransformationsToCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, mediaElement: HTMLImageElement | HTMLVideoElement) => {
      const { adjustments, transformations } = editorState!;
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
  
  const handleAiVideoExport = async () => {
    setIsExporting(true);
    toast({ title: "Iniciando exportação com IA...", description: "Isso pode levar alguns minutos." });
    
    // Constrói uma instrução de edição a partir do estado do editor
    const { adjustments, filterClass } = editorState!;
    let editInstructions = `Exporte este vídeo com resolução ${quality} e ${fps}fps.`;
    if (adjustments.brightness !== 100) editInstructions += ` Ajuste o brilho para ${adjustments.brightness}%.`;
    if (adjustments.contrast !== 100) editInstructions += ` Ajuste o contraste para ${adjustments.contrast}%.`;
    if (adjustments.saturate !== 100) editInstructions += ` Ajuste a saturação para ${adjustments.saturate}%.`;
    if (filterClass) editInstructions += ` Aplique um filtro de estilo '${filterClass}'.`;

    try {
        const result = await editVideo({
            videoDataUri: editorState!.mediaUrl!,
            editInstructions: editInstructions,
        });

        const link = document.createElement('a');
        link.href = result.editedVideoDataUri;
        link.download = `visioforge-export-${Date.now()}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({ title: "Exportação Concluída", description: "Seu vídeo foi processado pela IA e baixado." });

    } catch (error) {
        console.error("AI video export failed", error);
        toast({ title: "Falha na Exportação com IA", description: "Não foi possível processar o vídeo. Tente novamente.", variant: "destructive" });
    } finally {
        setIsExporting(false);
    }
  }


  const handleExport = async () => {
    if (!editorState?.mediaUrl) {
      toast({ title: "Nenhuma mídia para exportar.", variant: "destructive" });
      return;
    }
    
    if (isVideo && !downloadOriginal) {
        handleAiVideoExport();
        return;
    }

    setIsExporting(true);
    toast({ title: "Iniciando exportação...", description: "Isso pode levar alguns momentos." });
    
    try {
        let downloadUrl: string;
        const fileExtension = isVideo ? 'mp4' : (editorState.mediaType?.split('/')[1] || 'png');
        const fileName = `visioforge-export-${Date.now()}.${fileExtension}`;

        if (isVideo) {
             downloadUrl = editorState.mediaUrl;
             await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                throw new Error('Não foi possível obter o contexto do canvas.');
            }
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
                    <Label htmlFor="download-original">Baixar arquivo original sem edições</Label>
                </div>

                {!downloadOriginal && (
                    <div className="space-y-4 p-4 border rounded-md bg-secondary/50">
                        <p className="text-xs text-muted-foreground">A renderização de vídeo com edições é feita com IA e pode levar alguns minutos.</p>
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="quality">Qualidade</Label>
                                <Select value={quality} onValueChange={setQuality}>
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
                                <Select value={fps} onValueChange={setFps}>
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
