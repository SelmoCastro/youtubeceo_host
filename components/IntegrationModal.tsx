import React, { useState, useRef, useEffect } from 'react';
import { Settings, X, Search, FileJson } from 'lucide-react';

interface IntegrationModalProps {
    isOpen: boolean;
    onClose: () => void;
    provider: any;
    onSave: (key: string, model: string) => void;
}

export const IntegrationModal = ({ isOpen, onClose, provider, onSave }: IntegrationModalProps) => {
    const [key, setKey] = useState('');
    const [models, setModels] = useState<string[]>([]);
    const [selectedModel, setSelectedModel] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setKey('');
            setModels([]);
            setSelectedModel('');
        }
    }, [isOpen, provider]);

    if (!isOpen) return null;

    const fetchModels = async (apiKey: string) => {
        if (provider?.provider !== 'google') return;
        try {
            const res = await fetch(`/api/google/models?api_key=${apiKey}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setModels(data);
                if (data.includes('gemini-1.5-pro-latest')) setSelectedModel('gemini-1.5-pro-latest');
                else if (data.length > 0) setSelectedModel(data[0]);
            }
        } catch (e) { console.error("Error fetching models:", e); }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (provider?.provider === 'youtube') {
            const formData = new FormData();
            formData.append("file", file);

            try {
                alert("Enviando arquivo de segredo...");
                const res = await fetch("/api/integrations/youtube-secret", {
                    method: "POST",
                    body: formData
                });
                const data = await res.json();
                if (data.status === "success") {
                    alert("Arquivo enviado com sucesso! " + data.message);
                    onSave("oauth_token_pending", "");
                } else {
                    alert("Erro ao enviar: " + data.error);
                }
            } catch (err: any) {
                alert("Erro de conexão: " + err.message);
            }
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                const foundKey = json.installed?.client_secret || json.web?.client_secret || json.api_key || json.key || json.token || json.secret;

                if (foundKey) {
                    setKey(foundKey);
                    alert("Chave encontrada! Buscando modelos...");
                    fetchModels(foundKey);
                } else {
                    alert("Nenhum campo de chave padrão encontrado.");
                }
            } catch (error) {
                alert("Erro ao processar o arquivo JSON.");
            }
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#020617] border border-slate-800 rounded-2xl p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Settings size={20} className="text-blue-500" />
                        Configurar {provider?.name}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                            Chave da API / Token
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="password"
                                value={key}
                                onChange={(e) => setKey(e.target.value)}
                                onBlur={() => key && fetchModels(key)}
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-600"
                                placeholder="sk-..."
                            />
                            {provider?.provider === 'google' && (
                                <button
                                    onClick={() => fetchModels(key)}
                                    className="px-3 bg-slate-800 hover:bg-slate-700 text-blue-400 rounded-xl transition-colors"
                                    title="Buscar Modelos"
                                >
                                    <Search size={18} />
                                </button>
                            )}
                        </div>
                    </div>

                    {provider?.provider === 'google' && models.length > 0 && (
                        <div className="animate-in fade-in slide-in-from-top-2">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block">
                                Modelo (IA)
                            </label>
                            <select
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
                            >
                                {models.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-800"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-[#020617] px-2 text-slate-500">Ou</span>
                        </div>
                    </div>

                    <input
                        type="file"
                        accept=".json"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleFileUpload}
                    />

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 border border-dashed border-slate-700 hover:border-blue-500/50 hover:bg-slate-900/50 rounded-xl text-slate-400 hover:text-blue-400 flex items-center justify-center gap-2 transition-all group"
                    >
                        <FileJson size={18} />
                        <span className="font-medium">Carregar JSON (client_secret)</span>
                    </button>

                    <button
                        onClick={() => onSave(key, selectedModel)}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/20 transition-all mt-4"
                    >
                        Salvar Configuração
                    </button>
                </div>
            </div>
        </div>
    );
};
