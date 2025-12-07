"use client";

import React, { useState, useEffect } from 'react';
import {
    Wand2,
    DollarSign,
    PlayCircle,
    Plug
} from 'lucide-react';

interface Metric {
    value: string;
    trend: string;
    sub: string;
}

interface MetricsState {
    subscribers: Metric;
    views: Metric;
    revenue: Metric;
    pending_videos: Metric;
}

interface Video {
    id: string;
    title: string;
    thumbnail: string;
    publishedAt: string;
}

// --- Components & Views ---
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { IntegrationModal } from '../components/IntegrationModal';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { DashboardHome } from '../views/DashboardHome';
import { SettingsView } from '../views/SettingsView';
import { OptimizationView } from '../views/OptimizationView';
import { PerformanceView } from '../views/PerformanceView';
import { MonetizationView } from '../views/MonetizationView';
import { UploadView } from '../views/UploadView';

import { useAuth } from '../contexts/AuthenticationContext';
import { LoginView } from '../views/LoginView';
import { Loader2 } from 'lucide-react';

export default function DashboardPrototype() {
    const { user, loading: authLoading } = useAuth(); // Auth Hook

    // --- STATE DEFINITIONS (Must be at top) ---
    const [activeTab, setActiveTab] = useState('home');
    const [analytics, setAnalytics] = useState<{ dates: string[], views: number[] } | null>(null);
    const [metrics, setMetrics] = useState<MetricsState | null>(null);
    const [loading, setLoading] = useState(true);

    // Optimization State
    const [optUrl, setOptUrl] = useState('');
    const [optLoading, setOptLoading] = useState(false);
    const [optResult, setOptResult] = useState<any>(null);
    const [myVideos, setMyVideos] = useState<Video[]>([]);
    const [myShorts, setMyShorts] = useState<Video[]>([]);
    const [loadingVideos, setLoadingVideos] = useState(false);

    // New Features State
    const [optMode, setOptMode] = useState<'manual' | 'auto'>('manual');
    const [targetCtr, setTargetCtr] = useState<number>(15);

    // Image Gen State
    const [imgPrompt, setImgPrompt] = useState('');
    const [imgLoading, setImgLoading] = useState(false);
    const [imgResult, setImgResult] = useState('');

    // Integrations & Revenue State
    const [integrations, setIntegrations] = useState<any[]>([]);
    const [revenueData, setRevenueData] = useState<any>(null);
    const [selectedIntegration, setSelectedIntegration] = useState<any>(null);

    // --- EFFECTS (Must be at top) ---
    // Fetch Integrations when tab is active
    useEffect(() => {
        if (activeTab === 'config' || activeTab === 'settings') {
            fetch('/api/integrations').then(r => r.json()).then(setIntegrations).catch(console.error);
        }
        if (activeTab === 'monet' && !revenueData) {
            fetch('/api/dashboard/revenue').then(r => r.json()).then(setRevenueData).catch(console.error);
        }
    }, [activeTab]);

    // Initial Data Fetch
    useEffect(() => {
        // Only fetch if user is present, but hook MUST exist regardless.
        // We can just rely on the API returning 401 if not logged in, or check user inside.
        if (!user) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                const [resMetrics] = await Promise.all([
                    fetch('/api/dashboard/metrics'),
                    // Initial analytics fetch (30 days default)
                    fetch('/api/dashboard/analytics?days=30')
                ]);

                const dMetrics = await resMetrics.json();
                const dAnalyticsRes = await fetch('/api/dashboard/analytics?days=30');
                const dAnalytics = await dAnalyticsRes.json();

                setMetrics(dMetrics);
                if (!dAnalytics.error) setAnalytics(dAnalytics);

            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        fetch('/api/integrations').then(r => r.json()).then(setIntegrations).catch(console.error);
    }, [user]); // Added dependency on user

    // --- AUTH GUARD (Conditional Returns must happen AFTER all hooks) ---
    if (authLoading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-[#020617] text-white">
                <Loader2 className="animate-spin text-blue-500" size={48} />
            </div>
        );
    }

    if (!user) {
        return <LoginView />;
    }

    const fetchMyVideos = async () => {
        setLoadingVideos(true);
        try {
            const res = await fetch('/api/youtube/videos');
            const data = await res.json();
            if (data.videos) setMyVideos(data.videos);
            if (data.shorts) setMyShorts(data.shorts);
        } catch (error) {
            console.error("Erro ao carregar vídeos:", error);
        } finally {
            setLoadingVideos(false);
        }
    };

    const handleSaveKey = async (key: string, model: string = '') => {
        if (!selectedIntegration || !key) return;

        try {
            await fetch('/api/integrations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: "default_user",
                    provider: selectedIntegration.provider,
                    api_key: key,
                    model: model
                })
            });

            // Refresh integrations
            const r = await fetch('/api/integrations');
            setIntegrations(await r.json());

            alert(`Chave para ${selectedIntegration.provider} salva com sucesso!`);
            setSelectedIntegration(null);
        } catch (error) {
            console.error(error);
            alert("Erro ao salvar chave. Tente novamente.");
        }
    };

    const handleGenerateImage = async (model: string = 'flux') => {
        const promptToUse = imgPrompt || optResult?.viral_titles?.[0] || "Miniatura Youtube";
        if (!promptToUse) return;
        setImgLoading(true);
        try {
            const res = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: promptToUse, model: model })
            });
            const data = await res.json();
            setImgResult(data.url);
        } catch (e) { console.error(e); }
        finally { setImgLoading(false); }
    };

    const handleOptimize = async (overrideVideoId?: string) => {
        const idToUse = overrideVideoId || optUrl.split("v=")[1];
        if (!idToUse) return;

        setOptResult(null);
        setOptLoading(true);

        try {
            const res = await fetch('/api/optimize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    video_id: idToUse,
                    mode: optMode,
                    target_ctr: targetCtr
                }),
            });
            const data = await res.json();
            setOptResult(data);
            return data;
        } catch (error) {
            console.error(error);
            setOptResult({
                viral_titles: [],
                seo_description: "Erro de conexão com o servidor.",
                tags: [],
                feedback: "Verifique se o backend está rodando."
            });
            return null;
        } finally {
            setOptLoading(false);
        }
    };

    const fetchAnalytics = async (days: number) => {
        try {
            const res = await fetch(`/api/dashboard/analytics?days=${days}`);
            const data = await res.json();
            if (!data.error) setAnalytics(data);
        } catch (error) {
            console.error("Error fetching analytics:", error);
        }
    };



    // Fallback data if API fails or loading
    const displayMetrics = metrics || {
        subscribers: { value: "---", trend: "0%", sub: "Carregando..." },
        views: { value: "---", trend: "0%", sub: "Carregando..." },
        revenue: { value: "---", trend: "0%", sub: "Carregando..." },
        pending_videos: { value: "---", trend: "0%", sub: "Carregando..." }
    };

    const INTEGRATION_MAP: any = {
        'openai': { name: 'OpenAI (GPT-4)', icon: <Wand2 size={24} className="text-emerald-400" /> },
        'youtube': { name: 'YouTube Data API', icon: <PlayCircle size={24} className="text-rose-500" /> },
        'google_ads': { name: 'Google Ads', icon: <DollarSign size={24} className="text-blue-400" /> },
        'google': { name: 'Google Gemini', icon: <Wand2 size={24} className="text-blue-400" /> },
        'stripe': { name: 'Stripe', icon: <DollarSign size={24} className="text-indigo-400" /> }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-blue-500/30">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px]" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150" />
            </div>

            <div className="relative z-10 flex h-screen overflow-hidden">
                <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

                <main className="flex-1 overflow-y-auto bg-slate-950/50">
                    <div className="p-8">
                        {activeTab === 'home' && (
                            <ErrorBoundary moduleName="Dashboard">
                                <DashboardHome
                                    displayMetrics={displayMetrics}
                                    analytics={analytics}
                                    integrations={integrations}
                                    setActiveTab={setActiveTab}
                                    setSelectedIntegration={setSelectedIntegration}
                                    INTEGRATION_MAP={INTEGRATION_MAP}
                                    onRangeChange={fetchAnalytics}
                                />
                            </ErrorBoundary>
                        )}

                        {activeTab === 'perf' && (
                            <ErrorBoundary moduleName="Performance">
                                <PerformanceView />
                            </ErrorBoundary>
                        )}

                        {activeTab === 'monet' && (
                            <ErrorBoundary moduleName="Monetização">
                                <MonetizationView revenueData={revenueData} />
                            </ErrorBoundary>
                        )}

                        {(activeTab === 'config' || activeTab === 'settings') && (
                            <ErrorBoundary moduleName="Configurações">
                                <SettingsView
                                    user={user}
                                    integrations={integrations}
                                    setSelectedIntegration={setSelectedIntegration}
                                    INTEGRATION_MAP={INTEGRATION_MAP}
                                />
                            </ErrorBoundary>
                        )}

                        {activeTab === 'opt' && (
                            <ErrorBoundary moduleName="Otimização">
                                <OptimizationView
                                    optMode={optMode}
                                    setOptMode={setOptMode}
                                    targetCtr={targetCtr}
                                    setTargetCtr={setTargetCtr}
                                    fetchMyVideos={fetchMyVideos}
                                    myVideos={myVideos}
                                    myShorts={myShorts}
                                    optResult={optResult}
                                    optLoading={optLoading}
                                    optUrl={optUrl}
                                    setOptUrl={setOptUrl}
                                    handleOptimize={handleOptimize}
                                    imgPrompt={imgPrompt}
                                    setImgPrompt={setImgPrompt}
                                    handleGenerateImage={handleGenerateImage}
                                    imgLoading={imgLoading}
                                    imgResult={imgResult}
                                    handleGoBack={() => setOptResult(null)}
                                />
                            </ErrorBoundary>
                        )}

                        {(activeTab === 'upload' || activeTab === 'create') && (
                            <ErrorBoundary moduleName="Magic Video">
                                <UploadView />
                            </ErrorBoundary>
                        )}
                    </div>
                </main>
            </div>

            <IntegrationModal
                isOpen={!!selectedIntegration}
                onClose={() => setSelectedIntegration(null)}
                provider={selectedIntegration}
                onSave={handleSaveKey}
            />
        </div>
    );
}
