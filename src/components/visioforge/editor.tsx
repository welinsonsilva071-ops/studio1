
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Header } from './header';
import { CanvasArea } from './canvas-area';
import { UploadCloud, X } from 'lucide-react';
import { Button } from '../ui/button';
import type { Tool, Transformations, Adjustments } from "./editor";
import { Icons } from "./icons";
import { AdjustmentsPanel } from "./panels/adjustments-panel";
import { TextPanel } from "./panels/text-panel";
import { StickersPanel } from "./panels/stickers-panel";
import { AiPanel } from "./panels/ai-panel";
import { CropPanel } from "./panels/crop-panel";
import { AudioPanel } from "./panels/audio-panel";
import { FiltersPanel } from "./panels/filters-panel";
import { Timeline } from './timeline';
import { cn } from '@/lib/utils';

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

export interface TimelineTrack {
    id: string;
    type: 'video' | 'image' | 'audio' | 'filter';
    name: string;
    duration?: number; // in seconds
    source: string;
}
export interface EditorState {
    mediaUrl: string | null;
    mediaType: string | null;
    filterClass: string;
    adjustments: Adjustments;
    transformations: Transformations;
    tracks: TimelineTrack[];
}

const allTools: { name: Tool; icon: React.FC<React.SVGProps<SVGSVGElement>>; label: string; videoOnly: boolean }[] = [
    { name: 'crop', icon: Icons.crop, label: 'Cortar', videoOnly: false },
    { name: 'adjust', icon: Icons.adjust, label: 'Ajustes', videoOnly: false },
    { name: 'filters', icon: Icons.filters, label: 'Filtros', videoOnly: false },
    { name: 'text', icon: Icons.text, label: 'Texto', videoOnly: false },
    { name: 'stickers', icon: Icons.stickers, label: 'Adesivos', videoOnly: false },
    { name: 'audio', icon: Icons.audio, label: 'Áudio', videoOnly: true },
    { name: 'ai', icon: Icons.ai, label: 'Magia', videoOnly: false },
];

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
        tracks: [],
    });
    
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('A IA está pensando...');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedTool, setSelectedTool] = useState<Tool>('none');
    
    const updateEditorState = (updates: Partial<EditorState>) => {
        setEditorState(prevState => ({ ...prevState, ...updates }));
    };

    const addTrack = (track: Omit<TimelineTrack, 'id'>) => {
        const newTrack = { ...track, id: `track_${Date.now()}`};
        // Avoid duplicate tracks of certain types if necessary
        if (track.type === 'audio') {
            // Remove existing audio track before adding a new one
            updateEditorState({ tracks: [...editorState.tracks.filter(t => t.type !== 'audio'), newTrack] });
        } else {
             updateEditorState({ tracks: [...editorState.tracks, newTrack] });
        }
    }

    const resetEditorState = (clearMedia = false) => {
        const newState: EditorState = {
            mediaUrl: clearMedia ? null : editorState.mediaUrl,
            mediaType: clearMedia ? null : editorState.mediaType,
            filterClass: '',
            adjustments: initialAdjustments,
            transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
            tracks: clearMedia ? [] : editorState.tracks.filter(t => t.type !== 'filter' && t.type !== 'audio'),
        };
        setEditorState(newState);
        setSelectedTool('none');
    };

    const handleSetMedia = (url: string, type: string) => {
        resetEditorState(true); // Clear everything before loading new media
        const mediaTrack: TimelineTrack = {
            id: 'main_media',
            type: type.startsWith('video') ? 'video' : 'image',
            name: type.startsWith('video') ? 'Vídeo Principal' : 'Imagem Principal',
            source: url,
        };
        setEditorState({
            mediaUrl: url,
            mediaType: type,
            filterClass: '',
            adjustments: initialAdjustments,
            transformations: { rotate: 0, scaleX: 1, scaleY: 1 },
            tracks: [mediaTrack],
        });
    }
    
    useEffect(() => {
        // Update filter track
        const filterTrack = editorState.tracks.find(t => t.type === 'filter');
        if (editorState.filterClass && !filterTrack) {
            addTrack({ type: 'filter', name: editorState.filterClass, source: editorState.filterClass});
        } else if (!editorState.filterClass && filterTrack) {
            updateEditorState({ tracks: editorState.tracks.filter(t => t.type !== 'filter')});
        }
    }, [editorState.filterClass]);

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

    const handleToolSelect = (tool: Tool) => {
        setSelectedTool(currentTool => currentTool === tool ? 'none' : tool);
    };

    const isVideo = editorState.mediaType?.startsWith('video/');
    const availableTools = allTools.filter(tool => !tool.videoOnly || isVideo);

    const renderPanel = () => {
        switch (selectedTool) {
            case "adjust":
                return <AdjustmentsPanel adjustments={editorState.adjustments} setAdjustments={(adjustments) => updateEditorState({ adjustments })} />;
            case "text":
                return <TextPanel />;
            case "stickers":
                return <StickersPanel mediaUrl={editorState.mediaUrl!} />;
            case "audio":
                return <AudioPanel mediaUrl={editorState.mediaUrl!} mediaType={editorState.mediaType!} setMedia={handleSetMedia} setIsLoading={setIsLoading} setLoadingMessage={setLoadingMessage} adjustments={editorState.adjustments} setAdjustments={(adjustments) => updateEditorState({ adjustments })} addTrack={addTrack} />;
            case "ai":
                return <AiPanel mediaUrl={editorState.mediaUrl!} setMedia={handleSetMedia} setIsLoading={setIsLoading} setLoadingMessage={setLoadingMessage} />;
            case "crop":
                return <CropPanel transformations={editorState.transformations} setTransformations={(transformations) => updateEditorState({ transformations })} />;
            case "filters":
                return <FiltersPanel setFilterClass={(filterClass) => updateEditorState({ filterClass })} />;
            default:
                return null;
        }
    };

    const renderContent = () => {
        if (editorState.mediaUrl && editorState.mediaType) {
            return (
                 <div className="flex flex-col w-full h-full">
                    {/* Top half: Canvas Area */}
                    <div className="h-1/2 flex items-center justify-center relative min-h-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-secondary/50 to-background p-4 md:p-8">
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
                    
                    {/* Bottom half: Timeline and Toolbar */}
                    <div className="h-1/2 flex flex-col bg-background border-t-2 border-primary/20">
                        {/* Timeline Area */}
                        <Timeline tracks={editorState.tracks} />

                        {/* Toolbar */}
                        <div className="flex justify-start md:justify-center items-center p-2 gap-2 overflow-x-auto border-t">
                            {availableTools.map(tool => (
                                <Button 
                                    key={tool.name} 
                                    variant={selectedTool === tool.name ? "secondary" : "ghost"}
                                    className="flex flex-col items-center justify-center h-16 w-16 gap-1 flex-shrink-0"
                                    onClick={() => handleToolSelect(tool.name)}
                                >
                                    <tool.icon className="w-6 h-6" />
                                    <span className="text-xs">{tool.label}</span>
                                </Button>
                            ))}
                        </div>
                        {/* Panel Area */}
                        <div className={cn("bg-card/50 border-t transition-all duration-300 ease-in-out overflow-hidden flex-1", selectedTool !== 'none' ? 'max-h-full' : 'max-h-0')}>
                             <div className="relative overflow-y-auto h-full w-full">
                                <Button variant="ghost" size="icon" className="absolute top-2 right-2 z-10" onClick={() => setSelectedTool('none')}>
                                    <X className="h-4 w-4" />
                                </Button>
                                {renderPanel()}
                            </div>
                        </div>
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
    );
}
