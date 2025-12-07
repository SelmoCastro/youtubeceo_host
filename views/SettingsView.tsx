import React, { useState, useEffect } from 'react';
import { IntegrationCard } from '../components/IntegrationCard';
import { Settings, Key, Brain, FileText, CheckCircle2, Shield, Loader2, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface SettingsViewProps {
    integrations: any[];
    setSelectedIntegration: (integration: any) => void;
    INTEGRATION_MAP: any;
    user: any;
}

export const SettingsView = ({ integrations, setSelectedIntegration, INTEGRATION_MAP, user }: SettingsViewProps) => {
    const [activeTab, setActiveTab] = useState<'general' | 'keys' | 'brain' | 'logs'>('general');
    const [loading, setLoading] = useState(false);

    // Ecclesia DNA State
    const [channelName, setChannelName] = useState("");
    const [niche, setNiche] = useState("Catolicismo");
    const [tone, setTone] = useState("Solenidade");
    const [patronSaint, setPatronSaint] = useState("");
    const [bannedWords, setBannedWords] = useState("");
    const [sysPrompt, setSysPrompt] = useState("");
    const [tags, setTags] = useState("");

    // Fetch Settings on Mount
    useEffect(() => {
        if (!user) return;
        const fetchSettings = async () => {
            try {
                const res = await fetch(`/api/settings/brain?user_id=${user.id || 'default_user'}`);
                if (res.ok) {
                    const data = await res.json();
                    setChannelName(data.channel_name || "");
                    setNiche(data.niche || "Catolicismo");
                    setTone(data.tone || "Solenidade");
                    setPatronSaint(data.patron_saint || "");
                    setBannedWords(Array.isArray(data.banned_words) ? data.banned_words.join(", ") : data.banned_words || "");
                    setSysPrompt(data.system_prompt || "");
                    setTags(Array.isArray(data.tags) ? data.tags.join(", ") : data.tags || "");
                }
            } catch (e) {
                console.error("Failed to load settings", e);
                toast.error("Erro ao carregar configurações.");
            }
        };
        fetchSettings();
    }, [user]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const payload = {
                user_id: user?.id || "default_user",
                channel_name: channelName,
                niche,
                tone,
                patron_saint: patronSaint,
                banned_words: bannedWords,
                system_prompt: sysPrompt,
                tags: tags
            };

            const res = await fetch('/api/settings/brain', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                toast.success("DNA do Canal atualizado com sucesso!");
            } else {
                toast.error("Erro ao salvar configurações.");
            }
        } catch (e) {
            console.error(e);
            toast.error("Erro de conexão.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Page Header */}
            <div>
                <h2 className="text-2xl font-bold text-white">Configurações Ecclesia</h2>
                <p className="text-slate-400">Defina a identidade católica, chaves e comportamento da IA.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800 w-fit">
                {[
                    { id: 'general', label: 'DNA do Canal', icon: Settings },
                    { id: 'brain', label: 'Persona (IA)', icon: Brain },
                    { id: 'keys', label: 'Chaves de API', icon: Key },
                    { id: 'logs', label: 'Logs', icon: FileText },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all",
                            activeTab === tab.id
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                        )}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl min-h-[500px]">

                {/* TAB: DNA DO CANAL (Ecclesia Specs) */}
                {activeTab === 'general' && (
                    <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-left-4">

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-bold">Nome do Canal</label>
                                <input
                                    type="text"
                                    value={channelName}
                                    onChange={(e) => setChannelName(e.target.value)}
                                    placeholder="Ex: Ecclesia Militans"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-bold">Santo de Devoção (Patrono)</label>
                                <input
                                    type="text"
                                    value={patronSaint}
                                    onChange={(e) => setPatronSaint(e.target.value)}
                                    placeholder="Ex: São Miguel Arcanjo"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-bold">Nicho Litúrgico</label>
                                <select
                                    value={niche}
                                    onChange={(e) => setNiche(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                >
                                    <option>Catolicismo & Espiritualidade</option>
                                    <option>História da Igreja</option>
                                    <option>Apologética</option>
                                    <option>Vidas dos Santos</option>
                                    <option>Notícias do Vaticano</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-bold">Tom de Voz</label>
                                <select
                                    value={tone}
                                    onChange={(e) => setTone(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                >
                                    <option value="Solenidade">Solenidade (Formal/Litúrgico)</option>
                                    <option value="Carismático">Carismático (Enérgico/Jovem)</option>
                                    <option value="Apologético">Apologético (Defesa da Fé)</option>
                                    <option value="Catequético">Catequético (Ensino)</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm text-slate-400 font-bold">Palavras Banidas (Separadas por vírgula)</label>
                            <input
                                type="text"
                                value={bannedWords}
                                onChange={(e) => setBannedWords(e.target.value)}
                                placeholder="Ex: Sorte, Universo, Energia, Karma..."
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                            />
                            <p className="text-xs text-slate-500">A IA será instruída a evitar estritamente este vocabulário.</p>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-800">
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Salvar DNA
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB: CÉREBRO (Persona) */}
                {activeTab === 'brain' && (
                    <div className="max-w-3xl space-y-6 animate-in fade-in slide-in-from-left-4">
                        <div>
                            <label className="text-sm font-bold text-purple-400 mb-2 block">System Prompt (EcclesiaGPT)</label>
                            <textarea
                                value={sysPrompt}
                                onChange={(e) => setSysPrompt(e.target.value)}
                                className="w-full h-64 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-300 focus:border-purple-500 outline-none resize-none font-mono text-sm leading-relaxed"
                            />
                            <p className="text-xs text-slate-500 mt-2">Este XML instrui a IA sobre como estruturar roteiros e verificar teologia.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-400">Tags Padrão de SEO (Ocultas)</label>
                            <input
                                type="text"
                                value={tags}
                                onChange={(e) => setTags(e.target.value)}
                                placeholder="#Catolicismo #Igreja #Fé"
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-300 focus:border-purple-500 outline-none font-mono text-sm"
                            />
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-800">
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Atualizar Cérebro
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB: CHAVES */}
                {activeTab === 'keys' && (
                    <div className="animate-in fade-in slide-in-from-left-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            {Object.keys(INTEGRATION_MAP).map((key) => {
                                const details = INTEGRATION_MAP[key];
                                const isConnected = integrations.some((i: any) => i.provider === key);
                                return (
                                    <IntegrationCard
                                        key={key}
                                        name={details.name}
                                        icon={details.icon}
                                        status={isConnected ? 'active' : 'inactive'}
                                        layout="grid"
                                        onClick={() => setSelectedIntegration({ provider: key, name: details.name })}
                                    />
                                );
                            })}
                        </div>
                        <div className="bg-slate-950 p-6 rounded-xl border border-blue-900/30 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Shield size={100} className="text-blue-500" />
                            </div>
                            <h3 className="text-blue-400 font-bold mb-2 flex items-center gap-2"><CheckCircle2 size={18} /> Segurança Garantida</h3>
                            <p className="text-sm text-slate-400 max-w-lg">
                                Suas chaves são criptografadas (AES-256) no Banco de Dados.
                            </p>
                        </div>
                    </div>
                )}

                {/* TAB: LOGS */}
                {activeTab === 'logs' && (
                    <div className="animate-in fade-in slide-in-from-left-4">
                        <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden font-mono text-xs">
                            <div className="p-8 text-center text-slate-500">
                                Logs do Sistema (Em breve)
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
