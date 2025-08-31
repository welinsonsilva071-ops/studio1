
"use client";

import React, { useState, useRef } from 'react';
import { Header } from './header';
import { MainToolbar } from './main-toolbar';
import { CanvasArea } from './canvas-area';
import { PropertiesSidebar } from './properties-sidebar';
import { UploadCloud } from 'lucide-react';
import { Button } from '../ui/button';

export type Tool = 'adjust' | 'filters' | 'text' | 'stickers' | 'ai' | 'crop' | 'audio';

export interface Transformations {
    rotate: number;
    scaleX: number;
    scaleY: number;
}

export function Editor() {
    const [selectedTool, setSelectedTool] = useState<Tool>('adjust');
    const [mediaUrl, setMediaUrl] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const [filterClass, setFilterClass] = useState('');
    const [adjustments, setAdjustments] = useState({ brightness: 100, contrast: 100, saturate: 100 });
    const [transformations, setTransformations] = useState<Transformations>({ rotate: 0, scaleX: 1, scaleY: 1 });
    const [mediaKey, setMediaKey] = useState(Date.now());
    const fileInputRef = useRef<HTMLInputElement>(null);

    const resetEditorState = () => {
        setAdjustments({ brightness: 100, contrast: 100, saturate: 100 });
        setFilterClass('');
        setTransformations({ rotate: 0, scaleX: 1, scaleY: 1 });
        setSelectedTool('adjust');
    }

    const handleSetMedia = (url: string, type: string) => {
        setMediaUrl(url);
        setMediaType(type);
        setMediaKey(Date.now()); // Force re-render of media component
        resetEditorState();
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
            <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 overflow-hidden relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background gap-4">
                {mediaUrl && mediaType ? (
                    <>
                        <CanvasArea
                            key={mediaKey}
                            mediaUrl={mediaUrl}
                            mediaType={mediaType}
                            isLoading={isLoading}
                            loadingMessage={loadingMessage}
                            filterClass={filterClass}
                            adjustments={adjustments}
                            transformations={transformations}
                        />
                        <div className="w-full flex-grow-0 max-w-5xl">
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
                                transformations={transformations}
                                setTransformations={setTransformations}
                            />
                        </div>
                        <div className="w-full flex-shrink-0 max-w-5xl">
                             <MainToolbar selectedTool={selectedTool} setSelectedTool={setSelectedTool} mediaType={mediaType} />
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center gap-6 p-10 border-2 border-dashed border-primary/20 rounded-2xl text-center bg-card/50">
                        <div className="rounded-full bg-primary/10 p-4">
                            <UploadCloud className="h-12 w-12 text-primary" />
                        </div>
                        <h2 className="text-2xl font-bold">Comece seu Projeto</h2>
                        <p className="text-muted-foreground max-w-sm">
                            Arraste e solte um arquivo aqui ou clique no botão abaixo para carregar uma imagem ou vídeo e começar a editar.
                        </p>
                        <Button onClick={handleUploadClick} size="lg">
                            Carregar Mídia
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
}
