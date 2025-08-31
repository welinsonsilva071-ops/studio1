"use client";

import React, { useState } from 'react';
import { Header } from './header';
import { MainToolbar } from './main-toolbar';
import { CanvasArea } from './canvas-area';
import { PropertiesSidebar } from './properties-sidebar';

export type Tool = 'adjust' | 'filters' | 'text' | 'stickers' | 'ai' | 'crop';

export function Editor() {
    const [selectedTool, setSelectedTool] = useState<Tool>('adjust');
    const [imageUrl, setImageUrl] = useState<string>('https://picsum.photos/1280/720');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const [filterClass, setFilterClass] = useState('');
    const [adjustments, setAdjustments] = useState({ brightness: 100, contrast: 100, saturate: 100 });
    const [imageKey, setImageKey] = useState(Date.now());

    const handleSetImageUrl = (url: string) => {
        setImageUrl(url);
        setImageKey(Date.now()); // Force re-render of Image component
    }

    return (
        <div className="flex flex-col h-screen bg-background text-foreground font-body">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <MainToolbar selectedTool={selectedTool} setSelectedTool={setSelectedTool} />
                <main className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-auto relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background">
                    <CanvasArea 
                        key={imageKey}
                        imageUrl={imageUrl} 
                        isLoading={isLoading} 
                        loadingMessage={loadingMessage}
                        filterClass={filterClass} 
                        adjustments={adjustments} />
                </main>
                <PropertiesSidebar 
                    selectedTool={selectedTool} 
                    setImageUrl={handleSetImageUrl} 
                    imageUrl={imageUrl}
                    setIsLoading={setIsLoading}
                    setLoadingMessage={setLoadingMessage}
                    setFilterClass={setFilterClass}
                    adjustments={adjustments}
                    setAdjustments={setAdjustments}
                />
            </div>
        </div>
    );
}
