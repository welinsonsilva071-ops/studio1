"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function TextPanel() {
  return (
    <Card className="border-0 shadow-none rounded-none">
      <CardHeader>
        <CardTitle>Text & Captions</CardTitle>
        <CardDescription>Add and style text on your media.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <Label htmlFor="text-input">Text</Label>
            <Input id="text-input" placeholder="Enter your text" />
        </div>
        <div className="space-y-2">
            <Label htmlFor="font-select">Font</Label>
             <Select defaultValue="inter">
              <SelectTrigger id="font-select">
                <SelectValue placeholder="Select a font" />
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
            <Label htmlFor="animation-select">Animation</Label>
             <Select defaultValue="none">
              <SelectTrigger id="animation-select">
                <SelectValue placeholder="Select an animation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="fade-in">Fade In</SelectItem>
                <SelectItem value="slide-up">Slide Up</SelectItem>
                <SelectItem value="pulse">Pulse</SelectItem>
              </SelectContent>
            </Select>
        </div>
        <Button className="w-full">Add Text</Button>
      </CardContent>
    </Card>
  );
}
