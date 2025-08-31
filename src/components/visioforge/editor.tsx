
"use client";

import React, { useState, useRef } from 'react';
import { Header } from './header';
import { CanvasArea } from './canvas-area';
import { UploadCloud } from 'lucide-react';
import { Button } from '../ui/button';
import { EditorSidebar } from './editor-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

export type Tool = 'adjust' | 'text' | 'stickers' | 'ai' | 'crop' | 'audio' | 'filters' | 'none';

export interface Transformations {
    rotate: number;
    scaleX: number;
    scaleY: number;
}

export interface Adjustments {
    brightness: number;
    contrast: number;
    saturate: number;
    blackPoint: number;
    vignette: number;
    matrix: number[];
    gain: number;
}

export interface EditorState {
    mediaUrl: string | null;
    mediaType: string | null;
    filterClass: string;
    adjustments: Adjustments;
    transformations: Transformations;
}

export function Editor() {
    const initialAdjustments: Adjustments = { 
        brightness: 100, 
        contrast: 100, 
        saturate: 100,
        blackPoint: 0,
        vignette: 0,
        matrix: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
        gain: 100,
    };
    
    const [editorState, setEditorState] = useState<EditorState>({
        mediaUrl: null,
        mediaType: null,
        filterClass: '',
        adjustments: initialAdjustments,
        transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
    });
    
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const updateEditorState = (updates: Partial<EditorState>) => {
        setEditorState(prevState => ({ ...prevState, ...updates }));
    };

    const resetEditorState = (clearMedia = false) => {
        const newState: EditorState = {
            mediaUrl: clearMedia ? null : editorState.mediaUrl,
            mediaType: clearMedia ? null : editorState.mediaType,
            filterClass: '',
            adjustments: initialAdjustments,
            transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
        };
        setEditorState(newState);
    };

    const handleSetMedia = (url: string, type: string) => {
        resetEditorState(true); // Clear everything before loading new media
        setEditorState({
            mediaUrl: url,
            mediaType: type,
            filterClass: '',
            adjustments: initialAdjustments,
            transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
        });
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

    const renderContent = () => {
        if (editorState.mediaUrl && editorState.mediaType) {
            return (
                 <div className="flex w-full h-full">
                    <EditorSidebar
                        mediaType={editorState.mediaType}
                        mediaUrl={editorState.mediaUrl}
                        setMedia={handleSetMedia}
                        setIsLoading={setIsLoading}
                        setLoadingMessage={setLoadingMessage}
                        adjustments={editorState.adjustments}
                        setAdjustments={(adjustments) => updateEditorState({ adjustments })}
                        transformations={editorState.transformations}
                        setTransformations={(transformations) => updateEditorState({ transformations })}
                        setFilterClass={(filterClass) => updateEditorState({ filterClass })}
                    />
                    <div className="w-full flex-1 flex items-center justify-center relative min-h-0 p-4 md:p-8 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background">
                       <CanvasArea
                            key={`${editorState.mediaUrl}-${JSON.stringify(editorState.transformations)}`}
                            mediaUrl={editorState.mediaUrl}
                            mediaType={editorState.mediaType}
                            isLoading={isLoading}
                            loadingMessage={loadingMessage}
                            filterClass={editorState.filterClass}
                            adjustments={editorState.adjustments}
                            transformations={editorState.transformations}
                        />
                    </div>
                 </div>
            );
        }

        return (
            <main className="flex-1 flex flex-col p-4 md:p-8 overflow-hidden bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background">
                <div className="flex-1 flex items-center justify-center">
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
                </div>
            </main>
        );
    }

    return (
        <SidebarProvider>
            <div className="flex flex-col h-screen bg-background text-foreground font-body">
                <Header onUploadClick={handleUploadClick} editorState={editorState} />
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,video/*"
                />
                <div className="flex flex-1 overflow-hidden">
                    {renderContent()}
                </div>
            </div>
        </SidebarProvider>
    );
}
