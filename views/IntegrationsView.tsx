import React, { useState } from 'react';
import { IntegrationCard } from '../components/IntegrationCard';
import { Settings, Key, Brain, FileText, CheckCircle2, Shield, Bell } from 'lucide-react';
import { cn } from '../lib/utils';

interface IntegrationsViewProps {
    integrations: any[];
    setSelectedIntegration: (integration: any) => void;
    INTEGRATION_MAP: any;
}

export const IntegrationsView = ({ integrations, setSelectedIntegration, INTEGRATION_MAP }: IntegrationsViewProps) => {
    const [activeTab, setActiveTab] = useState<'general' | 'keys' | 'brain' | 'logs'>('keys');

    // Mocks for prototype
    const [channelName, setChannelName] = useState("Meu Canal Católico");
    const [niche, setNiche] = useState("Catolicismo");
    const [sysPrompt, setSysPrompt] = useState("Você é um historiador especialista em teologia católica. Use tom solene, mas acessível...");

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Page Header */}
            <div>
                <h2 className="text-2xl font-bold text-white">Configurações do Sistema</h2>
                <p className="text-slate-400">Gerencie chaves de API, preferências da IA e logs do sistema.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800 w-fit">
                {[
                    { id: 'general', label: 'Geral', icon: Settings },
                    { id: 'keys', label: 'Chaves de API', icon: Key },
                    { id: 'brain', label: 'Cérebro da IA', icon: Brain },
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

                {/* SUB-ABA A: GERAL */}
                {activeTab === 'general' && (
                    <div className="max-w-2xl space-y-8 animate-in fade-in slide-in-from-left-4">
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Preferências do Canal</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400">Nome do Canal</label>
                                    <input
                                        type="text"
                                        value={channelName}
                                        onChange={(e) => setChannelName(e.target.value)}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400">Idioma de Saída</label>
                                    <select className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none">
                                        <option value="pt-BR">Português (Brasil)</option>
                                        <option value="en-US">English (US)</option>
                                        <option value="es-ES">Español</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm text-slate-400">Nicho Principal (Calibração da IA)</label>
                                <select
                                    value={niche}
                                    onChange={(e) => setNiche(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:border-blue-500 outline-none"
                                >
                                    <option>Catolicismo & Espiritualidade</option>
                                    <option>História & Curiosidades</option>
                                    <option>Tecnologia & AI</option>
                                    <option>Finanças & Investimentos</option>
                                    <option>Saúde & Bem-Estar</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Notificações</h3>
                            <div className="space-y-3">
                                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950/50 cursor-pointer hover:bg-slate-900 transition-colors">
                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500" />
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-white">Alertar meta de views</div>
                                        <div className="text-xs text-slate-500">Receba um aviso quando um vídeo bater a meta.</div>
                                    </div>
                                </label>
                                <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950/50 cursor-pointer hover:bg-slate-900 transition-colors">
                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-red-600 focus:ring-red-500" />
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-white">Alertar erros de API</div>
                                        <div className="text-xs text-slate-500">Seja notificado imediatamente se uma chave falhar (401/429).</div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold transition-transform active:scale-95">Salvar Alterações</button>
                        </div>
                    </div>
                )}

                {/* SUB-ABA B: CHAVES DE API */}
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
                                Suas chaves são armazenadas localmente no banco de dados SQLite criptografado.
                                Nenhuma chave é enviada para servidores externos além dos provedores oficiais (Google, OpenAI, etc).
                            </p>
                        </div>
                    </div>
                )}

                {/* SUB-ABA C: CÉREBRO */}
                {activeTab === 'brain' && (
                    <div className="max-w-3xl space-y-6 animate-in fade-in slide-in-from-left-4">
                        <div>
                            <label className="text-sm font-bold text-purple-400 mb-2 block">Persona do Roteirista (System Prompt)</label>
                            <textarea
                                value={sysPrompt}
                                onChange={(e) => setSysPrompt(e.target.value)}
                                className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-300 focus:border-purple-500 outline-none resize-none font-mono text-sm leading-relaxed"
                                placeholder="Defina como a IA deve se comportar..."
                            />
                            <p className="text-xs text-slate-500 mt-2">Isso define o "tom de voz" de todos os vídeos gerados automaticamente.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400">Tags Padrão (SEO)</label>
                                <input
                                    type="text"
                                    defaultValue="#Historia #Documentario #Curiosidades"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-300 focus:border-purple-500 outline-none font-mono text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400">Tamanho do Roteiro (Tokens)</label>
                                <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-lg border border-slate-700">
                                    <span className="text-xs text-slate-500">Curto</span>
                                    <input type="range" className="flex-1 accent-purple-500" />
                                    <span className="text-xs text-slate-500">Longo</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg font-bold transition-transform active:scale-95">Atualizar Cérebro</button>
                        </div>
                    </div>
                )}

                {/* SUB-ABA D: LOGS */}
                {activeTab === 'logs' && (
                    <div className="animate-in fade-in slide-in-from-left-4">
                        <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden font-mono text-xs">
                            <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex justify-between">
                                <span className="text-slate-400 font-bold">System Events</span>
                                <span className="text-slate-600">Last 24h</span>
                            </div>
                            <div className="divide-y divide-slate-800/50 max-h-[400px] overflow-y-auto">
                                {[
                                    { time: "18:45:12", type: "INFO", msg: "Dashboard loaded successfully", source: "System" },
                                    { time: "18:42:05", type: "SUCCESS", msg: "Image generated (Imagen 3) - 1024x1024", source: "Worker-1" },
                                    { time: "18:41:55", type: "WARN", msg: "Gemini API latency high (1.2s)", source: "API Client" },
                                    { time: "18:30:22", type: "INFO", msg: "User updated preferences", source: "Auth" },
                                    { time: "18:15:00", type: "ERROR", msg: "Failed to connect to ElevenLabs: 401 Unauthorized", source: "TTS Engine", color: "text-red-400" },
                                ].map((log, i) => (
                                    <div key={i} className="px-4 py-2 flex items-center gap-4 hover:bg-slate-900/50 transition-colors">
                                        <span className="text-slate-600 w-20 shrink-0">{log.time}</span>
                                        <span className={cn(
                                            "w-16 shrink-0 font-bold",
                                            log.type === 'ERROR' ? 'text-red-500' :
                                                log.type === 'WARN' ? 'text-yellow-500' :
                                                    log.type === 'SUCCESS' ? 'text-emerald-500' : 'text-blue-500'
                                        )}>{log.type}</span>
                                        <span className={cn("flex-1 truncate", log.color || "text-slate-300")}>{log.msg}</span>
                                        <span className="text-slate-600 hidden md:block">{log.source}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};
