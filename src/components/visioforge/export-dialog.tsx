
"use client";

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

const exportOptions = {
    'video': [
        { value: '1080p_60', label: '1080p 60fps' },
        { value: '1080p_30', label: '1080p 30fps' },
        { value: '720p_60', label: '720p 60fps' },
        { value: '720p_30', label: '720p 30fps' },
        { value: '2k_60', label: '2k 60fps' },
        { value: '2k_30', label: '2k 30fps' },
    ]
};

export function ExportDialog({ children, mediaType }: { children: React.ReactNode, mediaType: string | null }) {
  const isVideo = mediaType?.startsWith('video/');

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
          <Button type="submit">Iniciar Exportação</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
