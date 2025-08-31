"use client";

import React, { useState, useRef } from 'react';
import { Header } from './header';
import { MainToolbar } from './main-toolbar';
import { CanvasArea } from './canvas-area';
import { PropertiesSidebar } from './properties-sidebar';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';

export type Tool = 'adjust' | 'filters' | 'text' | 'stickers' | 'ai' | 'crop' | 'audio';

export function Editor() {
    const [selectedTool, setSelectedTool] = useState<Tool>('adjust');
    const [mediaUrl, setMediaUrl] = useState<string>('https://picsum.photos/1280/720');
    const [mediaType, setMediaType] = useState<string>('image/jpeg');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const [filterClass, setFilterClass] = useState('');
    const [adjustments, setAdjustments] = useState({ brightness: 100, contrast: 100, saturate: 100 });
    const [mediaKey, setMediaKey] = useState(Date.now());
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSetMedia = (url: string, type: string) => {
        setMediaUrl(url);
        setMediaType(type);
        setMediaKey(Date.now()); // Force re-render of media component
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                handleSetMedia(e.target?.result as string, file.type);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col h-screen bg-background text-foreground font-body">
            <Header onUploadClick={handleUploadClick} mediaType={mediaType} />
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,video/*"
            />
            <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 overflow-auto relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background gap-4">
                <CanvasArea
                    key={mediaKey}
                    mediaUrl={mediaUrl}
                    mediaType={mediaType}
                    isLoading={isLoading}
                    loadingMessage={loadingMessage}
                    filterClass={filterClass}
                    adjustments={adjustments}
                />
                <div className="w-full flex-grow-0">
                    <PropertiesSidebar
                        selectedTool={selectedTool}
                        setMedia={(url, type) => handleSetMedia(url, type)}
                        mediaUrl={mediaUrl}
                        mediaType={mediaType}
                        setIsLoading={setIsLoading}
                        setLoadingMessage={setLoadingMessage}
                        setFilterClass={setFilterClass}
                        adjustments={adjustments}
                        setAdjustments={setAdjustments}
                    />
                </div>
                <div className="w-full flex-shrink-0">
                     <MainToolbar selectedTool={selectedTool} setSelectedTool={setSelectedTool} />
                </div>
            </main>
        </div>
    );
}
