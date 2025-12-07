
import React, { useState } from 'react';
import { UploadCloud, FileAudio, Youtube, Wand2, PlayCircle, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export const UploadView = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    // Data
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [audioPath, setAudioPath] = useState<string>("");

    // New Fields
    const [projectName, setProjectName] = useState("");
    const [outputDir, setOutputDir] = useState("F:\\Automação");

    const [transcription, setTranscription] = useState("");
    const [prompts, setPrompts] = useState<any[]>([]);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [videoUrl, setVideoUrl] = useState("");
    const [imgModel, setImgModel] = useState("gemini-2.5-flash-image");

    // Browse Folder
    const handleBrowseFolder = async () => {
        try {
            const res = await fetch("http://127.0.0.1:8000/api/system/select-folder");
            const data = await res.json();
            if (data.path) {
                setOutputDir(data.path);
            }
        } catch (error) {
            console.error(error);
            alert("Erro ao abrir seletor de pasta.");
        }
    };

    // Step 1: Upload Audio
    const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!projectName.trim()) {
            alert("Por favor, digite o nome do projeto/vídeo primeiro.");
            e.target.value = "";
            return;
        }

        const file = e.target.files?.[0];
        if (!file) return;
        setAudioFile(file);

        const formData = new FormData();
        formData.append("file", file);

        setLoading(true);
        setStatus("Enviando áudio...");
        try {
            const res = await fetch("http://127.0.0.1:8000/api/video/upload-audio", { method: "POST", body: formData });
            const data = await res.json();
            if (data.status === "success") {
                setAudioPath(data.file_path);
                setStep(2);
                // Auto start transcription
                handleTranscribe(data.file_path);
            } else {
                alert("Erro upload: " + data.error);
            }
        } catch (e) { alert("Erro conexao"); }
        finally { setLoading(false); }
    };

    // Step 2: Transcribe
    const handleTranscribe = async (path: string) => {
        setLoading(true);
        setStatus("Transcrevendo áudio (pode demorar)...");
        try {
            const res = await fetch(`http://127.0.0.1:8000/api/video/transcribe?file_path=${encodeURIComponent(path)}`, { method: "POST" });
            const data = await res.json();
            if (data.status === "success") {
                if (!data.transcription) {
                    setStatus("Transcrição vazia. O áudio pode estar mudo ou com ruído.");
                    alert("Aviso: A IA retornou texto vazio.");
                } else {
                    setTranscription(data.transcription);
                }
            } else {
                setStatus(`Erro: ${data.error}`);
                alert(`Erro na transcrição: ${data.error}`);
            }
        } catch (e: any) {
            setStatus(`Erro de conexão: ${e.message}`);
            alert("Erro de conexão com o servidor.");
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Generate Prompts
    const handleGeneratePrompts = async () => {
        setLoading(true);
        setStatus("Criando roteiro visual com IA...");
        try {
            const res = await fetch("http://127.0.0.1:8000/api/video/generate-prompts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ transcription })
            });
            const data = await res.json();
            if (data.prompts) {
                setPrompts(data.prompts);
                setStep(3);
                // Trigger Remote Generation
                generatePreviewImages(data.prompts);
            }
        } catch (e) { alert("Erro prompts"); }
        finally { setLoading(false); }
    };

    // Generate Preview Images (Server Side - Remote Web AI)
    const generatePreviewImages = async (promptList: any[]) => {
        setLoading(true);
        setStatus("Baixando imagens de IA (Alta Qualidade)...");

        // Extract texts
        const prompts = promptList.map(p => p.text);

        try {
            const res = await fetch("http://127.0.0.1:8000/api/video/generate-images-remote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompts, model: imgModel })
            });

            const data = await res.json();

            if (data.images) {
                setGeneratedImages(data.images);
            } else {
                alert("Erro ao baixar imagens da nuvem.");
            }

        } catch (e) {
            console.error(e);
            alert("Erro ao conectar com o Backend de Imagens");
        } finally {
            setLoading(false);
        }
    };

    // Step 4: Render Video
    const handleRender = async () => {
        setLoading(true);
        setStatus("Renderizando vídeo final (Isso vai demorar um pouco)...");
        try {
            const payload = {
                audio_path: audioPath,
                images: generatedImages,
                durations: prompts.map((p: any) => p.duration || 5),
                project_name: projectName,
                output_dir: outputDir
            };

            const res = await fetch("http://127.0.0.1:8000/api/video/render", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.status === "success") {
                setVideoUrl("http://127.0.0.1:8000" + data.video_url);
                setStep(4);
            } else {
                alert("Erro render: " + data.error);
            }
        } catch (e) { alert("Erro conexao"); }
        finally { setLoading(false); }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Magic Video Maker ✨
                </h2>
                <p className="text-slate-400">Transforme áudio em vídeo automaticamente usando IA.</p>
            </div>

            {/* Stepper */}
            <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className={cn("flex items-center gap-2", step >= s ? "text-blue-400" : "text-slate-600")}>
                        <div className={cn("w-8 h-8 rounded-full flex items-center justify-center font-bold border",
                            step >= s ? "bg-blue-600/20 border-blue-500" : "bg-slate-800 border-slate-700")}>
                            {s}
                        </div>
                        <span className="hidden md:inline font-medium">
                            {s === 1 ? "Upload" : s === 2 ? "Transcrição" : s === 3 ? "Storyboard" : "Vídeo"}
                        </span>
                    </div>
                ))}
            </div>

            {loading && (
                <div className="bg-blue-600/10 border border-blue-500/30 p-4 rounded-xl flex items-center gap-3 animate-pulse">
                    <Loader2 className="animate-spin text-blue-400" />
                    <span className="text-blue-200">{status}</span>
                </div>
            )}

            {/* Steps Content */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl">

                {step === 1 && (
                    <div className="text-center space-y-6 py-10">
                        <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileAudio size={40} className="text-slate-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-white">Carregue seu Áudio</h3>

                        {/* Project Name & Path Input */}
                        <div className="max-w-md mx-auto space-y-4 mb-6">
                            <input
                                type="text"
                                placeholder="Nome do Vídeo (ex: Historia do Café)"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-blue-500 outline-none text-center font-bold"
                            />

                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={outputDir}
                                    onChange={(e) => setOutputDir(e.target.value)}
                                    className="flex-1 bg-slate-950/50 border border-slate-700 rounded-lg p-3 text-slate-300 text-sm font-mono"
                                    placeholder="Pasta de Destino..."
                                />
                                <button
                                    onClick={handleBrowseFolder}
                                    className="bg-slate-700 hover:bg-slate-600 text-white px-4 rounded-lg flex items-center gap-2 transition-colors"
                                    title="Selecionar Pasta"
                                >
                                    📂
                                </button>
                            </div>

                            {/* AI Model Selector */}
                            <div className="flex flex-col gap-2 text-left">
                                <label className="text-sm text-slate-400 font-medium">Estilo Visual (Renderização)</label>
                                <select
                                    value={imgModel}
                                    onChange={(e) => setImgModel(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                >
                                    <option value="imagen-3.0-generate-001">Alta Qualidade (Imagen 3)</option>
                                    <option value="gemini-2.5-flash-image">Rápido / Rascunho (Flash Image)</option>
                                    <option value="flux">Flux (Pollinations)</option>
                                    <option value="flux-realism">Flux Realism (Pollinations)</option>
                                </select>
                            </div>
                        </div>

                        <p className="text-slate-400 max-w-md mx-auto">Suporta MP3 ou WAV. O sistema irá transcrever e gerar imagens automaticamente.</p>

                        <label className="inline-flex cursor-pointer bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105">
                            <UploadCloud className="mr-2" />
                            Selecionar Arquivo
                            <input type="file" className="hidden" accept="audio/*" onChange={handleAudioUpload} />
                        </label>
                    </div>
                )}

                {step === 2 && !loading && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">Revisar Transcrição</h3>
                            <button onClick={handleGeneratePrompts} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                                <Wand2 size={16} /> Gerar Storyboard
                            </button>
                        </div>
                        <textarea
                            value={transcription}
                            onChange={(e) => setTranscription(e.target.value)}
                            className="w-full h-64 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-300 focus:border-blue-500 outline-none resize-none font-mono leading-relaxed"
                        />
                    </div>
                )}

                {step === 3 && !loading && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-white">Storyboard (Prompts de IA)</h3>
                            <button onClick={handleRender} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-bold shadow-lg shadow-green-900/20">
                                <PlayCircle size={18} /> RENDERIZAR VÍDEO
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {prompts.map((p, i) => (
                                <div key={i} className="bg-slate-950 border border-slate-700 rounded-xl overflow-hidden group">
                                    <div className="aspect-video bg-slate-900 relative group-hover:opacity-90 transition-opacity">
                                        <img
                                            src={generatedImages[i]}
                                            alt="AI Generated Preview"
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded text-xs text-white backdrop-blur-sm">
                                            {p.duration}s
                                        </div>
                                    </div>
                                    <div className="p-3 space-y-2">
                                        <textarea
                                            className="w-full bg-transparent text-xs text-slate-400 outline-none resize-none h-16"
                                            defaultValue={p.text}
                                        />
                                        <button
                                            onClick={async () => {
                                                const btn = document.getElementById(`btn-anim-${i}`);
                                                if (btn) btn.innerText = "⏳ Animando... (Pode demorar 2min)";
                                                try {
                                                    const res = await fetch("http://127.0.0.1:8000/api/video/animate", {
                                                        method: "POST",
                                                        headers: { "Content-Type": "application/json" },
                                                        body: JSON.stringify({ image_url: generatedImages[i] })
                                                    });
                                                    const d = await res.json();
                                                    if (d.video_url) {
                                                        // Replace static image with video clip for preview
                                                        // or just open it? Let's alert for now or update state
                                                        alert("Vídeo Gerado: " + d.video_url);
                                                        window.open(d.video_url, "_blank");
                                                        if (btn) btn.innerText = "✅ Feito!";
                                                    } else {
                                                        alert("Erro: " + d.error);
                                                        if (btn) btn.innerText = "❌ Erro";
                                                    }
                                                } catch (e) { alert("Erro Conexão"); }
                                            }}
                                            id={`btn-anim-${i}`}
                                            className="w-full bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 py-1 rounded transition-colors"
                                        >
                                            ✨ Animar com IA Local
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="text-center py-10 space-y-6">
                        <h3 className="text-2xl font-bold text-white mb-4">🎉 Vídeo Pronto!</h3>

                        {videoUrl && (
                            <div className="max-w-3xl mx-auto bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-800">
                                <video src={videoUrl} controls className="w-full" autoPlay />
                            </div>
                        )}

                        <div className="flex justify-center gap-4 mt-8">
                            <a href={videoUrl} download className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-xl font-medium">
                                Baixar Vídeo
                            </a>
                            <button onClick={() => setStep(1)} className="text-slate-400 hover:text-white px-6 py-3">
                                Criar Novo
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
