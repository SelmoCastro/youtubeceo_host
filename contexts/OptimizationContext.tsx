
"use client";

import React, { createContext, useContext, useState, useRef, useCallback } from "react";

interface BatchResult {
    id: string;
    oldTitle: string;
    newTitle: string;
    status: 'success' | 'error';
    error?: string;
}

interface OptimizationState {
    isBatchProcessing: boolean;
    currentVideoId: string | null; // For loading effect
    progress: { current: number; total: number };
    results: BatchResult[];
    showReviewModal: boolean;
}

interface OptimizationContextType extends OptimizationState {
    startBatch: (videos: any[], targetCtr: number, handleOptimizeFn: (id: string) => Promise<any>) => void;
    stopBatch: () => void;
    closeReviewModal: () => void;
}

const OptimizationContext = createContext<OptimizationContextType | undefined>(undefined);

export const OptimizationProvider = ({ children }: { children: React.ReactNode }) => {
    const [state, setState] = useState<OptimizationState>({
        isBatchProcessing: false,
        currentVideoId: null,
        progress: { current: 0, total: 0 },
        results: [],
        showReviewModal: false
    });

    const abortControllerRef = useRef<AbortController | null>(null);

    const stopBatch = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setState(prev => ({ ...prev, isBatchProcessing: false, showReviewModal: true, currentVideoId: null }));
    }, []);

    const closeReviewModal = () => {
        setState(prev => ({ ...prev, showReviewModal: false, results: [] }));
    };

    const startBatch = async (videos: any[], targetCtr: number, handleOptimizeFn: (id: string) => Promise<any>) => {
        // Filter Logic
        const candidates = videos.filter(v => (v.ctr || 0) <= targetCtr);

        if (candidates.length === 0) {
            alert("Nenhum vídeo encontrado com esse critério.");
            return;
        }

        if (!confirm(`Confirmar otimização em massa de ${candidates.length} vídeos?\n\nIsso pode levar alguns minutos.`)) {
            return;
        }

        // Init Batch
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setState({
            isBatchProcessing: true,
            currentVideoId: null,
            progress: { current: 0, total: candidates.length },
            results: [],
            showReviewModal: false
        });

        const newResults: BatchResult[] = [];

        try {
            for (let i = 0; i < candidates.length; i++) {
                if (signal.aborted) break;

                const video = candidates[i];

                // Update State for Visuals
                setState(prev => ({
                    ...prev,
                    currentVideoId: video.id,
                    progress: { current: i + 1, total: candidates.length }
                }));

                try {
                    // 1. Optimize (Call passed function)
                    // We assume handleOptimizeFn handles the backend call.
                    // Note: If the component unmounts, handleOptimizeFn might be stale if it depends on component state.
                    // Ideally, the API call should be independent. 
                    // However, we are refactoring. Let's assume passed function is safe or we should duplicate logic here.
                    // Passing `handleOptimizeFn` is risky if the view unmounts.
                    // BUT: The goal is persistence. If users navigate away, OptimizationView unmounts, handleOptimizeFn (from View) might fail or not exist.
                    // FIX: We need to move `handleOptimize` logic to a generic API helper or inside the context.
                    // For now, let's execute the fetch logic directly here or use a helper imported.

                    // --- DIRECT API CALL LOGIC (Safe for Background) ---
                    // Helper to get opt suggestions
                    const optRes = await fetch(`http://127.0.0.1:8000/api/optimize?video_id=${video.id}`);
                    const optData = await optRes.json();

                    if (!optRes.ok) throw new Error(optData.detail || "Optimization Failed");

                    if (optData && optData.viral_titles?.length > 0) {
                        const bestTitle = optData.viral_titles[0];

                        // 2. Update YouTube
                        const updateRes = await fetch('http://127.0.0.1:8000/api/youtube/update', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                video_id: video.id,
                                title: bestTitle,
                                description: optData.seo_description,
                                tags: optData.tags
                            })
                        });

                        if (updateRes.ok) {
                            newResults.push({
                                id: video.id,
                                oldTitle: video.title,
                                newTitle: bestTitle,
                                status: 'success'
                            });
                        } else {
                            throw new Error("Update Yt Failed");
                        }
                    } else {
                        throw new Error("No titles returned");
                    }

                } catch (e: any) {
                    console.error(e);
                    newResults.push({
                        id: video.id,
                        oldTitle: video.title,
                        newTitle: '-',
                        status: 'error',
                        error: e.message
                    });
                }

                // Update results progressively ? or just at end?
                // Updating progressively allows review if stopped.
                setState(prev => ({ ...prev, results: [...newResults] }));

                // Delay
                await new Promise(r => setTimeout(r, 1000));
            }
        } catch (e) {
            console.error("Batch Fatal Error", e);
        } finally {
            setState(prev => ({
                ...prev,
                isBatchProcessing: false,
                currentVideoId: null,
                showReviewModal: true // Always show review at end
            }));
            abortControllerRef.current = null;
        }
    };

    return (
        <OptimizationContext.Provider value={{ ...state, startBatch, stopBatch, closeReviewModal }}>
            {children}
        </OptimizationContext.Provider>
    );
};

export const useOptimization = () => {
    const context = useContext(OptimizationContext);
    if (!context) throw new Error("useOptimization must be used within OptimizationProvider");
    return context;
};
