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
    'image': [
        { value: 'png', label: 'PNG' },
        { value: 'jpg', label: 'JPG' },
    ],
    'video': [
        { value: '1080p_60', label: '1080p 60fps' },
        { value: '1080p_30', label: '1080p 30fps' },
        { value: '720p_60', label: '720p 60fps' },
        { value: '720p_30', label: '720p 30fps' },
        { value: '2k_60', label: '2k 60fps' },
        { value: '2k_30', label: '2k 30fps' },
    ]
};

export function ExportDialog({ children }: { children: React.ReactNode }) {
  // A simple check, in a real app this would come from the editor state
  const mediaType = 'video'; 

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Exportar Mídia</DialogTitle>
          <DialogDescription>
            Escolha o formato e as configurações desejadas para a exportação.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="format" className="text-right">
              Qualidade
            </Label>
            <Select defaultValue={mediaType === 'image' ? 'png' : '1080p_30'}>
              <SelectTrigger id="format" className="col-span-3">
                <SelectValue placeholder="Selecione um formato" />
              </SelectTrigger>
              <SelectContent>
                {mediaType === 'image' 
                    ? exportOptions.image.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)
                    : exportOptions.video.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)
                }
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button type="submit">Iniciar Exportação</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
