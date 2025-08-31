
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function TextPanel() {
  return (
    <Card className="border-0 shadow-none rounded-none bg-transparent">
      <CardHeader className="px-4 pt-4 pb-2">
        <CardTitle>Texto e Legendas</CardTitle>
        <CardDescription>Adicione e estilize texto.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4">
        <div className="space-y-2">
            <Label htmlFor="text-input">Texto</Label>
            <Input id="text-input" placeholder="Digite seu texto" />
        </div>
        <div className="space-y-2">
            <Label htmlFor="font-select">Fonte</Label>
             <Select defaultValue="inter">
              <SelectTrigger id="font-select">
                <SelectValue placeholder="Selecione uma fonte" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inter">Inter</SelectItem>
                <SelectItem value="arial">Arial</SelectItem>
                <SelectItem value="times">Times New Roman</SelectItem>
                <SelectItem value="courier">Courier New</SelectItem>
              </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
            <Label htmlFor="animation-select">Animação</Label>
             <Select defaultValue="none">
              <SelectTrigger id="animation-select">
                <SelectValue placeholder="Selecione uma animação" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                <SelectItem value="fade-in">Aparecer</SelectItem>
                <SelectItem value="slide-up">Deslizar para Cima</SelectItem>
                <SelectItem value="pulse">Pulsar</SelectItem>
              </SelectContent>
            </Select>
        </div>
        <Button className="w-full">Adicionar Texto</Button>
      </CardContent>
    </Card>
  );
}
