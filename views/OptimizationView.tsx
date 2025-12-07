import React from 'react';
import { PlayCircle, Loader2, Smartphone, MonitorPlay, Wand2, Upload, RefreshCw, Search, Square } from 'lucide-react';
import { cn } from '../lib/utils';
import { useOptimization } from '../contexts/OptimizationContext';

interface OptimizationViewProps {
    optMode: 'manual' | 'auto';
    setOptMode: (mode: 'manual' | 'auto') => void;
    targetCtr: number;
    setTargetCtr: (ctr: number) => void;
    fetchMyVideos: () => void;
    myVideos: any[];
    myShorts: any[];
    optResult: any;
    optLoading: boolean;
    optUrl: string;
    setOptUrl: (url: string) => void;
    handleOptimize: (id?: string) => Promise<any>;
    imgPrompt: string;
    setImgPrompt: (prompt: string) => void;
    handleGenerateImage: (model?: string) => void;
    imgLoading: boolean;
    imgResult: string;
    handleGoBack: () => void;
    loadingList?: boolean;
}

export const OptimizationView = ({
    optMode, setOptMode, targetCtr, setTargetCtr, fetchMyVideos, myVideos, myShorts,
    optResult, optLoading, optUrl, setOptUrl, handleOptimize,
    imgPrompt, setImgPrompt, handleGenerateImage, imgLoading, imgResult, handleGoBack, loadingList
}: OptimizationViewProps) => {

    // Update Logic
    const [updatingYt, setUpdatingYt] = React.useState(false);
    const [selectedTitle, setSelectedTitle] = React.useState('');

    // State Restoration
    const [imgModel, setImgModel] = React.useState('flux');
    const [showLearning, setShowLearning] = React.useState(false);
    const [prefs, setPrefs] = React.useState({ instructions: '', style: 'Standard' });
    const [savingPrefs, setSavingPrefs] = React.useState(false);
    const [videoTab, setVideoTab] = React.useState<'long' | 'shorts'>('long');


    // Global Optimization Context
    const {
        isBatchProcessing,
        progress: batchProgress,
        startBatch,
        stopBatch,
        results: batchResults,
        showReviewModal: showBatchReview,
        closeReviewModal: setShowBatchReview, // Aliased to match local usage or use function directly
        currentVideoId
    } = useOptimization();

    // Map context function to local name for modal close if needed, but context has separate 'closeReviewModal'
    // Let's us direct context values code below.

    // File Input for CSV Import

    // File Input for CSV Import
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleCsvUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const formData = new FormData();
        Array.from(files).forEach((file) => {
            formData.append("files", file);
        });

        try {
            alert("Enviando arquivo... Aguarde.");
            const res = await fetch("http://127.0.0.1:8000/api/analytics/upload_csv", {
                method: "POST",
                body: formData
            });

            const result = await res.json();

            if (result.status === "success") {
                alert(`✅ Importação concluída!\n${result.message}\n\nA lista será atualizada...`);
                fetchMyVideos(); // Refresh List to see colors
            } else {
                alert(`❌ Erro na importação: ${result.message}`);
            }
        } catch (e: any) {
            alert(`❌ Erro de conexão: ${e.message}`);
        } finally {
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    React.useEffect(() => {
        // Fetch existing prefs
        fetch('http://127.0.0.1:8000/api/preferences')
            .then(res => res.json())
            .then(data => setPrefs(data))
            .catch(console.error);
    }, []);

    const savePrefs = async () => {
        setSavingPrefs(true);
        try {
            await fetch('http://127.0.0.1:8000/api/preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(prefs)
            });
            setShowLearning(false); // Close on success
        } catch (e) {
            alert("Erro ao salvar preferências");
        } finally {
            setSavingPrefs(false);
        }
    };

    const updateOnYoutube = async () => {
        if (!selectedTitle && optResult?.viral_titles?.length > 0) {
            alert("⚠️ Selecione um título primeiro (clique nele)!");
            return;
        }

        const targetId = optResult?.video_id;
        if (!targetId) {
            alert("Erro: ID do vídeo não encontrado na otimização. Tente otimizar novamente.");
            return;
        }

        if (!confirm(`Tem certeza que deseja atualizar o vídeo no YouTube?\n\nTítulo: ${selectedTitle}\n\nIsso alterará os dados reais do canal.`)) {
            return;
        }

        setUpdatingYt(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/api/youtube/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    video_id: targetId,
                    title: selectedTitle || (myVideos.find((v: any) => v.id === targetId)?.title || "Novo Título"),
                    description: optResult.seo_description,
                    tags: optResult.tags
                })
            });

            if (!res.ok) throw new Error(await res.text());

            alert("✅ Sucesso! Vídeo atualizado no YouTube.");
        } catch (e: any) {
            alert("❌ Erro ao atualizar: " + e.message);
        } finally {
            setUpdatingYt(false);
        }
    };

    const handleVideoClick = async (videoId: string) => {
        // AUTO MODE LOGIC
        if (optMode === 'auto') {
            // DIRECT ACTION - No Confirm

            // 1. Optimize
            const data = await handleOptimize(videoId);
            if (!data || !data.viral_titles?.length) {
                alert("Erro: A IA não retornou sugestões. Verifique se o backend está rodando e a chave de API está correta.");
                return;
            }

            // 2. Select First Title (Best Match for CTR)
            const bestTitle = data.viral_titles[0];
            setSelectedTitle(bestTitle);

            // 3. Update YouTube Immediately
            setUpdatingYt(true);
            try {
                const res = await fetch('http://127.0.0.1:8000/api/youtube/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        video_id: videoId,
                        title: bestTitle,
                        description: data.seo_description,
                        tags: data.tags
                    })
                });

                if (!res.ok) throw new Error(await res.text());

                setTimeout(() => {
                    alert(`✅ SUCESSO!\n\nOtimização aplicada automaticamente: "${bestTitle}"`);
                    // handleGoBack();  <-- REMOVED: User wants to see the menu/results
                }, 100);

            } catch (e: any) {
                alert("❌ Erro na automação: " + e.message);
            } finally {
                setUpdatingYt(false);
            }
        } else {
            // MANUAL MODE
            handleOptimize(videoId);
        }
    };



    const handleBatchOptimize = async () => {
        if (optMode !== 'auto') return;

        const sourceVideos = videoTab === 'long' ? myVideos : myShorts;
        const candidates = sourceVideos.filter(v => (v.ctr || 0) <= targetCtr);

        startBatch(candidates, targetCtr, handleOptimize);
    };

    const displayedVideos = videoTab === 'long' ? myVideos : myShorts;
    // Apply client-side filter for display if not handled by API
    // Assuming myVideos is raw list. The slider logic was in rendering?
    // Looking at previous reads, the slider variable `targetCtr` is passed to props but where is filtered?
    // Ah, we might need to verify if displayedVideos is already filtered.
    // In current file view, `displayedVideos` is just specific list.
    // The filtering seems to happen in the `.map` inside the JSX (which I can't look at fully now but likely).
    // For batch logic above, I implemented the filter manually.

    return (
        <>
            <div className="max-w-[1800px] mx-auto space-y-6">
                <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                    <div className="flex items-center gap-6">
                        <h2 className="text-2xl font-bold text-white">Otimização de Vídeo (SEO)</h2>

                        {/* Channel Brain Toggle */}
                        <button
                            onClick={() => setShowLearning(!showLearning)}
                            className={cn(
                                "px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2 border",
                                showLearning ? "bg-purple-600/20 text-purple-300 border-purple-500/50" : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                            )}
                        >
                            🧠 Cérebro do Canal
                        </button>

                        {/* Mode Toggle */}
                        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                            <button
                                onClick={() => setOptMode('manual')}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
                                    optMode === 'manual' ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-slate-300"
                                )}
                            >
                                Manual
                            </button>
                            <button
                                onClick={() => setOptMode('auto')}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
                                    optMode === 'auto' ? "bg-blue-600/20 text-blue-400 shadow-sm border border-blue-600/30" : "text-slate-400 hover:text-slate-300"
                                )}
                            >
                                Automático
                                {optMode === 'auto' && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
                            </button>
                        </div>

                        {/* CTR Filter Slider */}
                        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2">
                            {/* Re-labeled to clarify it's a filter */}
                            <span className="text-xs text-slate-400 font-medium">Filtrar CTR Máx:</span>
                            <div className="relative w-32 group">
                                <input
                                    type="range"
                                    min="1"
                                    max="20"
                                    step="1"
                                    value={targetCtr}
                                    onChange={(e) => setTargetCtr(Number(e.target.value))}
                                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    Mostrar vídeos &lt;= {targetCtr}% CTR
                                </div>
                            </div>
                            <span className="text-sm font-bold text-blue-400 w-8">{targetCtr}%</span>
                        </div>

                        {/* [NEW] Batch Optimize Button */}
                        {optMode === 'auto' && (
                            <button
                                onClick={isBatchProcessing ? stopBatch : handleBatchOptimize}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all",
                                    isBatchProcessing
                                        ? "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/50"
                                        : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50"
                                )}
                            >
                                {isBatchProcessing ? (
                                    <>
                                        <Square className="animate-pulse fill-white" size={14} />
                                        PARAR ({batchProgress.current}/{batchProgress.total})
                                    </>
                                ) : (
                                    <>
                                        <Wand2 size={14} />
                                        Otimizar Lista
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        {/* [NEW] CSV Import Button */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleCsvUpload}
                            accept=".csv"
                            multiple // Allow multiple files
                            className="hidden"
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs bg-green-600/20 text-green-400 border border-green-600/30 hover:bg-green-600/30 hover:text-green-300 px-3 py-2 rounded-lg transition-all flex items-center gap-2"
                            title="Importar CSV do YouTube Analytics para ver o CTR real"
                        >
                            <Upload size={14} />
                            Importar Dados
                        </button>

                        <button
                            onClick={fetchMyVideos}
                            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-2 rounded-lg border border-slate-700 transition-colors flex items-center gap-2"
                            title="Recarregar Lista"
                        >
                            <RefreshCw size={14} className={loadingList ? "animate-spin" : ""} />
                            Recarregar Lista
                        </button>
                    </div>
                </div>

                {/* LEARNING PANEL */}
                {showLearning && (
                    <div className="bg-slate-900/90 p-6 rounded-2xl border border-purple-500/30 animate-in slide-in-from-top-4 fade-in">
                        {/* ... (Learning Content - keeping same) ... */}
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            🧠 Configurações de Aprendizado
                            <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-1 rounded">A IA usará isso em todas as otimizações</span>
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-slate-400 block mb-1">Instruções Globais (Ex: "Sempre use CAIXA ALTA no início", "Fale com gírias gamers")</label>
                                <textarea
                                    value={prefs.instructions}
                                    onChange={(e) => setPrefs({ ...prefs, instructions: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-sm h-24 focus:border-purple-500 outline-none"
                                    placeholder="Digite regras que a IA nunca deve quebrar..."
                                />
                            </div>
                            <div>
                                <label className="text-sm text-slate-400 block mb-1">Estilo de Comunicação</label>
                                <select
                                    value={prefs.style}
                                    onChange={(e) => setPrefs({ ...prefs, style: e.target.value })}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white text-sm focus:border-purple-500 outline-none"
                                >
                                    <option value="Standard">Padrão (Equilibrado)</option>
                                    <option value="Aggressive">Agressivo / Polêmico</option>
                                    <option value="Educational">Educativo / Sério</option>
                                    <option value="Funny">Engraçado / Descontraído</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setShowLearning(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancelar</button>
                                <button
                                    onClick={savePrefs}
                                    disabled={savingPrefs}
                                    className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold transition-all disabled:opacity-50"
                                >
                                    {savingPrefs ? 'Salvando...' : 'Salvar Memória'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Standalone Image Generator */}
                {!optResult && (
                    <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-md">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Gerador de Thumbnail (Standalone)</h3>
                        <div className="flex gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <div className="flex gap-2">
                                    <select
                                        value={imgModel}
                                        onChange={(e) => setImgModel(e.target.value)}
                                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                                    >
                                        <option value="flux">Flux (Padrão)</option>
                                        <option value="gemini-2.5-flash-image">Gemini 2.5 Flash (Google)</option>
                                        <option value="imagen-3.0-generate-001">Imagen 3.0 (Google)</option>
                                        <option value="flux-realism">Flux Realism</option>
                                        <option value="any-dark">Any Dark</option>
                                        <option value="turbo">Turbo (Rápido)</option>
                                    </select>
                                </div>
                                <input
                                    type="text"
                                    value={imgPrompt}
                                    onChange={(e) => setImgPrompt(e.target.value)}
                                    placeholder="Prompt para a thumbnail..."
                                    className="w-full bg-[#020617] border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-all placeholder:text-slate-700"
                                />
                            </div>
                            <button
                                onClick={() => handleGenerateImage(imgModel)}
                                disabled={imgLoading}
                                className="px-6 py-3 h-fit bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed items-center flex"
                            >
                                {imgLoading ? 'Gerando...' : 'Gerar'}
                            </button>
                        </div>
                        {imgResult && (
                            <div className="mt-6 aspect-video rounded-xl overflow-hidden border border-slate-800 relative group">
                                <img src={imgResult} alt="Generated Thumbnail" className="w-full h-full object-cover" />
                                <a href={imgResult} download target="_blank" className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold">
                                    Baixar Imagem
                                </a>
                            </div>
                        )}
                    </div>
                )}

                {/* Video Grid Selection */}
                {
                    !optResult && (
                        <div className="space-y-4">
                            {/* TABS */}
                            <div className="flex gap-4 border-b border-slate-800/60 pb-1 mb-6">
                                <button
                                    onClick={() => setVideoTab('long')}
                                    className={cn(
                                        "text-sm font-medium pb-3 px-2 transition-all flex items-center gap-2 relative",
                                        videoTab === 'long' ? "text-blue-400" : "text-slate-400 hover:text-slate-200"
                                    )}
                                >
                                    <MonitorPlay size={16} />
                                    Vídeos Longos ({myVideos.filter(v => (v.ctr || 0) <= targetCtr).length})
                                    {videoTab === 'long' && <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>}
                                </button>
                                <button
                                    onClick={() => setVideoTab('shorts')}
                                    className={cn(
                                        "text-sm font-medium pb-3 px-2 transition-all flex items-center gap-2 relative",
                                        videoTab === 'shorts' ? "text-purple-400" : "text-slate-400 hover:text-slate-200"
                                    )}
                                >
                                    <Smartphone size={16} />
                                    Shorts ({myShorts.filter(v => (v.ctr || 0) <= targetCtr).length})
                                    {videoTab === 'shorts' && <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span>}
                                </button>
                            </div>

                            {displayedVideos.filter(video => (video.ctr || 0) <= targetCtr).length === 0 ? (
                                <div className="text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
                                    <p className="text-slate-400 mb-4">
                                        {displayedVideos.length === 0 ? "Nenhum vídeo carregado." : `Nenhum vídeo com CTR abaixo de ${targetCtr}%.`}
                                    </p>
                                    <button
                                        onClick={fetchMyVideos}
                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all"
                                    >
                                        Recarregar Lista
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                    {displayedVideos
                                        .filter(video => (video.ctr || 0) <= targetCtr)
                                        .map((video) => (
                                            <div
                                                key={video.id}
                                                onClick={() => handleVideoClick(video.id)}
                                                className={cn(
                                                    "group relative aspect-video bg-slate-900 rounded-xl overflow-hidden cursor-pointer transition-all",
                                                    currentVideoId === video.id
                                                        ? "border-2 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.5)] scale-105 z-10"
                                                        : "border border-transparent hover:border-blue-500/50"
                                                )}
                                            >
                                                {/* Spherical Loading Overlay */}
                                                {currentVideoId === video.id && (
                                                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                                                        <div className="relative w-12 h-12">
                                                            <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 border-r-transparent border-b-purple-500 border-l-transparent animate-spin"></div>
                                                            <div className="absolute inset-2 rounded-full border-4 border-t-transparent border-r-blue-500 border-b-transparent border-l-blue-500 animate-spin reverse"></div>
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <Wand2 size={16} className="text-white animate-pulse" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />

                                                {/* Video Info Overlay */}
                                                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                                                    <p className="text-xs text-white font-medium line-clamp-2 mb-1">{video.title}</p>
                                                    <div className="flex justify-between items-center text-[10px] text-slate-300">
                                                        <span>{video.views ? `${video.views} visualizações` : ''}</span>
                                                        <div className="flex items-center gap-2">
                                                            {/* Duration */}
                                                            <span className="bg-black/50 px-1 rounded">{video.duration?.replace("PT", "").replace("H", ":").replace("M", ":").replace("S", "")}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* CTR Badge - Top Left */}
                                                {video.ctr !== undefined && (
                                                    <div className={cn(
                                                        "absolute top-2 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded shadow flex items-center gap-1",
                                                        video.ctr < 2 ? "bg-red-600 text-white" :
                                                            video.ctr < 5 ? "bg-yellow-600 text-white" : "bg-emerald-600 text-white"
                                                    )}>
                                                        CTR: {video.ctr}%
                                                    </div>
                                                )}

                                                {/* Action Hover */}
                                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
                                                    <div className={cn(
                                                        "p-2 rounded-full text-white shadow-lg scale-90 group-hover:scale-100 transition-transform",
                                                        optMode === 'auto' ? "bg-purple-600" : "bg-blue-600"
                                                    )}>
                                                        {optMode === 'auto' ? <Wand2 size={20} className="fill-white text-purple-600" /> : <PlayCircle size={20} className="fill-white text-blue-600" />}
                                                    </div>
                                                </div>

                                                {/* Shorts Badge */}
                                                {video.seconds <= 105 && (
                                                    <div className="absolute top-2 right-2 bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                                                        SHORT
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    )
                }

                {/* Loading State */}
                {
                    optLoading && (
                        <div className="flex flex-col items-center justify-center py-20 space-y-6 animate-in fade-in zoom-in-95 duration-500">
                            <div className="relative">
                                <div className="w-20 h-20 rounded-full border-4 border-slate-800 border-t-blue-500 animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-blue-500 animate-pulse" />
                                </div>
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-xl font-bold text-white">Analisando Conteúdo...</h3>
                                <p className="text-slate-400 text-sm">A IA está lendo o roteiro, metadados e tendências.</p>
                            </div>
                        </div>
                    )
                }

                {/* Results */}
                {
                    optResult && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <button onClick={handleGoBack} className="text-xs text-slate-500 hover:text-white mb-2">← Voltar para seleção</button>

                            {/* Viral Titles */}
                            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-md">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        Titulos Virais (Alto CTR) 🔥
                                    </h3>
                                    {selectedTitle && (
                                        <span className="text-xs text-emerald-400 bg-emerald-950/30 px-2 py-1 rounded border border-emerald-900">
                                            Selecionado: {selectedTitle.substring(0, 30)}...
                                        </span>
                                    )}
                                </div>
                                <div className="grid gap-3">
                                    {optResult.viral_titles.map((title: string, i: number) => (
                                        <div
                                            key={i}
                                            onClick={() => setSelectedTitle(title)}
                                            className={cn(
                                                "group flex items-center justify-between p-4 bg-[#020617] rounded-xl border transition-all cursor-pointer",
                                                selectedTitle === title ? "border-emerald-500/50 bg-emerald-950/10" : "border-slate-800 hover:border-blue-500/30 hover:bg-slate-900"
                                            )}
                                        >
                                            <span className="text-white font-medium">{title}</span>
                                            {selectedTitle === title && <span className="text-xs text-emerald-500 font-bold">✓</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Description */}
                                <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-md">
                                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Descrição SEO (3 Linhas)</h3>
                                    <div className="p-4 bg-[#020617] rounded-xl border border-slate-800 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-mono">
                                        {optResult.seo_description}
                                    </div>
                                </div>

                                {/* Feedback Brutal */}
                                <div className="bg-rose-950/20 p-6 rounded-2xl border border-rose-900/30 backdrop-blur-md">
                                    <h3 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        Feedback Brutal 💀
                                    </h3>
                                    <div className="p-4 bg-[#020617] rounded-xl border border-rose-900/20 text-rose-200/80 text-sm leading-relaxed italic border-l-4 border-l-rose-600">
                                        "{optResult.feedback}"
                                    </div>
                                </div>
                            </div>

                            {/* Tags */}
                            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-md">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    Tags de Cauda Longa 🏷️
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {optResult.tags.map((tag: string, i: number) => (
                                        <span key={i} className="px-3 py-1.5 bg-[#020617] border border-slate-800 rounded-lg text-sm text-slate-300 hover:text-blue-400 hover:border-blue-900 transition-colors">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* NEW: UPDATE YOUTUBE ACTION */}
                            <div className="flex justify-end pt-4 border-t border-slate-800">
                                <button
                                    onClick={updateOnYoutube}
                                    disabled={updatingYt}
                                    className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-900/20 flex items-center gap-3 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {updatingYt ? <Loader2 className="animate-spin" /> : <PlayCircle size={20} className="fill-white text-red-600" />}
                                    {updatingYt ? 'Aplicando...' : 'Aplicar Tudo no YouTube'}
                                </button>
                            </div>

                            {/* Thumbnail Gen */}
                            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-md">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Gerar Thumbnail (IA)</h3>
                                <div className="flex gap-4 items-end">
                                    <div className="flex-1 space-y-2">
                                        <div className="flex gap-2">
                                            <select
                                                value={imgModel}
                                                onChange={(e) => setImgModel(e.target.value)}
                                                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                                            >
                                                <option value="flux">Flux (Padrão)</option>
                                                <option value="gemini-2.5-flash-image">Gemini 2.5 Flash (Google)</option>
                                                <option value="imagen-3.0-generate-001">Imagen 3.0 (Google)</option>
                                                <option value="flux-realism">Flux Realism</option>
                                                <option value="any-dark">Any Dark</option>
                                                <option value="turbo">Turbo (Rápido)</option>
                                            </select>
                                        </div>
                                        <input
                                            type="text"
                                            value={imgPrompt}
                                            onChange={(e) => setImgPrompt(e.target.value)}
                                            placeholder="Prompt para a thumbnail..."
                                            className="w-full bg-[#020617] border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-all placeholder:text-slate-700"
                                        />
                                    </div>
                                    <button
                                        onClick={() => handleGenerateImage(imgModel)}
                                        disabled={imgLoading}
                                        className="px-6 py-3 h-fit bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed items-center flex"
                                    >
                                        {imgLoading ? 'Gerando...' : 'Gerar'}
                                    </button>
                                </div>
                                {imgResult && (
                                    <div className="mt-6 aspect-video rounded-xl overflow-hidden border border-slate-800 relative group">
                                        <img src={imgResult} alt="Generated Thumbnail" className="w-full h-full object-cover" />
                                        <a href={imgResult} download target="_blank" className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white font-bold">
                                            Baixar Imagem
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                }
            </div >

            {/* [NEW] Batch Review Modal */}
            {
                showBatchReview && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Wand2 className="text-blue-500" />
                                    Relatório de Otimização em Massa
                                </h3>
                                <button onClick={setShowBatchReview} className="text-slate-400 hover:text-white">
                                    ✕
                                </button>
                            </div>

                            <div className="overflow-y-auto p-6 space-y-4">
                                <div className="grid grid-cols-12 gap-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                    <div className="col-span-5">Título Antigo</div>
                                    <div className="col-span-5">Novo Título (IA)</div>
                                    <div className="col-span-2 text-center">Status</div>
                                </div>

                                {batchResults.map((res, i) => (
                                    <div key={i} className="grid grid-cols-12 gap-4 items-center bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                                        <div className="col-span-5 text-sm text-slate-400 truncate" title={res.oldTitle}>
                                            {res.oldTitle}
                                        </div>
                                        <div className="col-span-5 text-sm text-green-400 font-medium truncate" title={res.newTitle}>
                                            {res.newTitle}
                                        </div>
                                        <div className="col-span-2 flex justify-center">
                                            {res.status === 'success' ? (
                                                <span className="text-[10px] bg-green-500/10 text-green-400 px-2 py-1 rounded-full border border-green-500/20">
                                                    SUCESSO
                                                </span>
                                            ) : (
                                                <span className="text-[10px] bg-red-500/10 text-red-400 px-2 py-1 rounded-full border border-red-500/20" title={res.error}>
                                                    ERRO
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-6 border-t border-slate-800 bg-slate-950/30 rounded-b-2xl flex justify-end">
                                <button
                                    onClick={setShowBatchReview}
                                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold transition-colors"
                                >
                                    Concluir
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );
};
