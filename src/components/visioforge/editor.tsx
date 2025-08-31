
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Header } from './header';
import { MainToolbar } from './main-toolbar';
import { CanvasArea } from './canvas-area';
import { PropertiesSidebar } from './properties-sidebar';
import { UploadCloud, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';

export type Tool = 'adjust' | 'filters' | 'text' | 'stickers' | 'ai' | 'crop' | 'audio' | 'none';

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
}

export interface EditorState {
    mediaUrl: string | null;
    mediaType: string | null;
    filterClass: string;
    adjustments: Adjustments;
    transformations: Transformations;
}

export function Editor() {
    const [selectedTool, setSelectedTool] = useState<Tool>('none');
    
    const initialAdjustments: Adjustments = { 
        brightness: 100, 
        contrast: 100, 
        saturate: 100,
        blackPoint: 0,
        vignette: 0,
        matrix: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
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

    // Load state from localStorage on mount
    useEffect(() => {
        try {
            const savedState = localStorage.getItem('visioforge-editor-state');
            if (savedState) {
                const parsedState = JSON.parse(savedState);
                // Basic validation
                if(parsedState.mediaUrl && parsedState.mediaType) {
                    setEditorState(parsedState);
                }
            }
        } catch (error) {
            console.error("Failed to load state from localStorage", error);
            localStorage.removeItem('visioforge-editor-state');
        }
    }, []);

    // Save state to localStorage whenever it changes
    useEffect(() => {
        try {
            if (editorState.mediaUrl) {
                const stateToSave = JSON.stringify(editorState);
                localStorage.setItem('visioforge-editor-state', stateToSave);
            } else {
                localStorage.removeItem('visioforge-editor-state');
            }
        } catch (error) {
            console.error("Failed to save state to localStorage", error);
        }
    }, [editorState]);
    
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
        setSelectedTool(clearMedia ? 'none' : 'adjust');
        if (clearMedia) {
             localStorage.removeItem('visioforge-editor-state');
        }
    };

    const handleSetMedia = (url: string, type: string) => {
        setEditorState({
            ...editorState,
            mediaUrl: url,
            mediaType: type,
            filterClass: '',
            adjustments: initialAdjustments,
            transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
        });
        setSelectedTool('adjust');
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

    const isPropertiesVisible = selectedTool !== 'none' && editorState.mediaUrl;
    
    return (
        <div className="flex flex-col h-screen bg-background text-foreground font-body">
            <Header onUploadClick={handleUploadClick} mediaType={editorState.mediaType} />
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,video/*"
            />
            <main className="flex-1 flex flex-col items-center justify-between p-4 md:p-8 overflow-hidden relative bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background gap-4">
                {editorState.mediaUrl && editorState.mediaType ? (
                    <>
                        <div className="w-full flex-1 flex items-center justify-center relative min-h-0">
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
                       
                        <div className="w-full flex-grow-0 max-w-5xl z-10">
                            {isPropertiesVisible && (
                                 <PropertiesSidebar
                                    selectedTool={selectedTool}
                                    setMedia={(url, type) => handleSetMedia(url, type)}
                                    mediaUrl={editorState.mediaUrl!}
                                    mediaType={editorState.mediaType!}
                                    setIsLoading={setIsLoading}
                                    setLoadingMessage={setLoadingMessage}
                                    setFilterClass={(filterClass) => updateEditorState({ filterClass })}
                                    adjustments={editorState.adjustments}
                                    setAdjustments={(adjustments) => updateEditorState({ adjustments })}
                                    transformations={editorState.transformations}
                                    setTransformations={(transformations) => updateEditorState({ transformations })}
                                />
                            )}
                             <MainToolbar 
                                selectedTool={selectedTool} 
                                setSelectedTool={(tool) => setSelectedTool(prev => prev === tool ? 'none' : tool)} 
                                mediaType={editorState.mediaType} 
                             />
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
                 {editorState.mediaUrl && (
                     <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => resetEditorState(true)}
                        className="absolute bottom-24 right-4 z-20"
                     >
                       <Trash2 className="mr-2 h-4 w-4" /> Limpar Edição
                    </Button>
                 )}
            </main>
        </div>
    );
}
