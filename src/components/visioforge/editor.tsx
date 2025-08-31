
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Header } from './header';
import { CanvasArea } from './canvas-area';
import { UploadCloud, Trash2, Edit } from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import Image from 'next/image';
import { EditingSidebar } from './editing-sidebar';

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

// Separate state for what gets stored in localStorage to avoid storage limit errors
export interface SavedState {
    mediaUrlPreview: string; // A smaller preview or placeholder
    mediaType: string;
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
    
    const [restoredState, setRestoredState] = useState<SavedState | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load state from localStorage on mount
    useEffect(() => {
        try {
            const savedStateJSON = localStorage.getItem('visioforge-editor-state');
            if (savedStateJSON) {
                const savedState = JSON.parse(savedStateJSON);
                if(savedState.mediaUrlPreview && savedState.mediaType) {
                    setRestoredState(savedState);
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
                // To avoid storage errors, only save a preview and the settings.
                const stateToSave: SavedState = {
                    mediaUrlPreview: editorState.mediaUrl.substring(0, 1000), // A small chunk for preview
                    mediaType: editorState.mediaType!,
                    filterClass: editorState.filterClass,
                    adjustments: editorState.adjustments,
                    transformations: editorState.transformations,
                };
                const stateToSaveJSON = JSON.stringify(stateToSave);
                localStorage.setItem('visioforge-editor-state', stateToSaveJSON);
            }
        } catch (error) {
             console.error("Failed to save state to localStorage. State might be too large.", error);
        }
    }, [editorState]);

    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (editorState.mediaUrl) {
                event.preventDefault();
                event.returnValue = 'Você tem certeza que quer sair? Suas alterações não salvas serão perdidas.';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [editorState.mediaUrl]);
    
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
        if (clearMedia) {
             localStorage.removeItem('visioforge-editor-state');
             setRestoredState(null);
        }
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
        setRestoredState(null);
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

    const handleContinueEditing = () => {
        if (restoredState) {
             alert("Para continuar, por favor, carregue o arquivo de mídia original novamente. Suas edições serão aplicadas automaticamente.");
             handleUploadClick();
        }
    }
    
    // When the file is re-uploaded, apply the saved settings
    useEffect(() => {
        if (editorState.mediaUrl && restoredState && editorState.mediaType === restoredState.mediaType) {
            setEditorState(prevState => ({
                ...prevState,
                filterClass: restoredState.filterClass,
                adjustments: restoredState.adjustments,
                transformations: restoredState.transformations,
            }));
            setRestoredState(null); // Clear restored state after applying
        }
    }, [editorState.mediaUrl, restoredState, editorState.mediaType]);


    const handleStartNewProject = () => {
        resetEditorState(true);
    }
    
    const renderContent = () => {
        if (restoredState && !editorState.mediaUrl) {
            return (
                <div className="flex-1 flex items-center justify-center">
                    <Card className="flex flex-col items-center justify-center gap-6 p-10 border-2 border-dashed border-primary/20 rounded-2xl text-center bg-card/50 max-w-lg">
                        <h2 className="text-2xl font-bold">Continuar de onde parou?</h2>
                        <p className="text-muted-foreground">
                            Encontramos uma edição salva. Carregue o arquivo original para continuar ou inicie um novo projeto.
                        </p>
                        <div className='flex gap-4'>
                            <Button onClick={handleContinueEditing} size="lg">
                                <Edit className="mr-2 h-4 w-4" /> Carregar e Continuar
                            </Button>
                            <Button onClick={handleStartNewProject} size="lg" variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Novo Projeto
                            </Button>
                        </div>
                    </Card>
                </div>
            )
        }

        if (editorState.mediaUrl && editorState.mediaType) {
            return (
                 <div className="flex flex-col w-full h-full gap-4">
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
                         <EditingSidebar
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
                    </div>
                 </div>
            );
        }

        return (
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
        );
    }

    return (
        <div className="flex flex-col h-screen bg-background text-foreground font-body">
            <Header onUploadClick={handleUploadClick} editorState={editorState} />
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*,video/*"
            />
            <main className="flex-1 flex flex-col p-4 md:p-8 overflow-y-auto bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background">
                {renderContent()}
            </main>
        </div>
    );
}

    