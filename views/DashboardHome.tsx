import React from 'react';
import { Users, PlayCircle, DollarSign, UploadCloud, Plug } from 'lucide-react';
import { MetricCard } from '../components/MetricCard';
import { IntegrationCard } from '../components/IntegrationCard';

interface DashboardHomeProps {
    displayMetrics: any;
    analytics: any;
    integrations: any[];
    setActiveTab: (tab: string) => void;
    setSelectedIntegration: (integration: any) => void;
    INTEGRATION_MAP: any;
    onRangeChange: (days: number) => void;
}

export const DashboardHome = ({
    displayMetrics,
    analytics,
    integrations,
    setActiveTab,
    setSelectedIntegration,
    INTEGRATION_MAP,
    onRangeChange
}: DashboardHomeProps) => {
    return (
        <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    title="Inscritos Totais"
                    value={displayMetrics.subscribers.value}
                    sub="vs 12.5K mês anterior"
                    trend={displayMetrics.subscribers.trend}
                    trendUp={!displayMetrics.subscribers.trend.startsWith("-")}
                    icon={Users}
                    delay={0}
                    explanation="Total de usuários inscritos no canal."
                />
                <MetricCard
                    title="Visualizações (30d)"
                    value={displayMetrics.views.value}
                    sub="vs 450K mês anterior"
                    trend={displayMetrics.views.trend}
                    trendUp={true}
                    icon={PlayCircle}
                    delay={100}
                    explanation="Total de visualizações nos últimos 30 dias."
                />
                <MetricCard
                    title="Receita Estimada"
                    value={displayMetrics.revenue.value}
                    sub="vs R$ 1.200,00 mês ant."
                    trend={displayMetrics.revenue.trend}
                    trendUp={true}
                    icon={DollarSign}
                    delay={200}
                    explanation="Receita estimada com base em RPM médio."
                />
                <MetricCard
                    title="Vídeos Publicados"
                    value={displayMetrics.pending_videos.value}
                    sub="Meta: 4 vídeos/mês"
                    trend="0"
                    trendUp={true}
                    icon={UploadCloud}
                    delay={300}
                    explanation="Total de vídeos públicos no canal."
                />
            </div>

            {/* Integrations Row (Minimalist) */}
            <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-4 p-6 rounded-2xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-xl">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white">Integrações Ativas</h3>
                        <button
                            onClick={() => setActiveTab('config')}
                            className="text-xs text-blue-400 hover:text-blue-300"
                        >
                            Gerenciar
                        </button>
                    </div>
                    <div className="space-y-3">
                        {integrations.length === 0 && <p className="text-slate-500 text-sm">Nenhuma integração.</p>}
                        {integrations.map((app: any, i: number) => {
                            const details = INTEGRATION_MAP[app.provider] || { name: app.provider, icon: <Plug /> };
                            // Only render if we want to show all, but visually distinguish connected ones
                            // User complained others were showing as 'active'.
                            // We will use app.connected to determine visual state.
                            const isActive = app.connected;

                            return (
                                <IntegrationCard
                                    key={i}
                                    name={details.name}
                                    icon={details.icon}
                                    status={isActive ? "active" : "inactive"}
                                    layout="row"
                                    onClick={() => {
                                        setSelectedIntegration({ provider: app.provider, name: details.name });
                                    }}
                                />
                            );
                        })}
                    </div>
                </div>

                {/* Main Chart */}
                <div className="col-span-12 lg:col-span-8 p-6 rounded-2xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-xl flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-bold text-white">Crescimento de Audiência</h3>
                        <select
                            className="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-1 outline-none focus:border-blue-500"
                            onChange={(e) => onRangeChange(Number(e.target.value))}
                        >
                            <option value={30}>Últimos 30 Dias</option>
                            <option value={90}>Últimos 90 Dias</option>
                            <option value={180}>Últimos 6 Meses</option>
                            <option value={365}>Último Ano</option>
                        </select>
                    </div>

                    <div className="flex-1 flex gap-4">
                        {/* Y-Axis Label (Dynamic) */}
                        <div className="flex flex-col justify-between text-xs text-slate-500 py-4 w-10 text-right">
                            {analytics && analytics.views && analytics.views.length > 0 ? (
                                <>
                                    <span>{Math.max(...analytics.views)}</span>
                                    <span>{Math.round(Math.max(...analytics.views) / 2)}</span>
                                    <span>0</span>
                                </>
                            ) : null}
                        </div>

                        <div className="flex-1 flex flex-col h-full relative">
                            {/* Bars Container */}
                            <div className="flex-1 flex items-end gap-1 mt-4 relative group pb-6">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                                    <div className="border-t border-slate-400 w-full" />
                                    <div className="border-t border-slate-400 w-full" />
                                    <div className="border-t border-slate-400 w-full" />
                                </div>

                                {analytics && analytics.views && analytics.views.length > 0 ? (
                                    // AREA CHART PROTOTYPE (CSS Only)
                                    <div className="w-full h-full flex items-end relative overflow-hidden">
                                        {/* Gradient Background */}
                                        <svg viewBox={`0 0 ${analytics.views.length * 10} 100`} className="w-full h-full absolute inset-0 z-0" preserveAspectRatio="none">
                                            <defs>
                                                <linearGradient id="gradientArea" x1="0" x2="0" y1="0" y2="1">
                                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                                                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                                                </linearGradient>
                                            </defs>
                                            <path
                                                d={`M0,100 ` + analytics.views.map((v: number, i: number) =>
                                                    `L${i * 10},${100 - ((v / Math.max(...analytics.views)) * 100)}`
                                                ).join(' ') + ` L${(analytics.views.length - 1) * 10},100 Z`}
                                                fill="url(#gradientArea)"
                                            />
                                            <path
                                                d={`M0,${100 - ((analytics.views[0] / Math.max(...analytics.views)) * 100)} ` + analytics.views.map((v: number, i: number) =>
                                                    `L${i * 10},${100 - ((v / Math.max(...analytics.views)) * 100)}`
                                                ).join(' ')}
                                                fill="none"
                                                stroke="#3b82f6"
                                                strokeWidth="2"
                                                vectorEffect="non-scaling-stroke"
                                            />
                                        </svg>

                                        {/* Interactive overlay points for tooltips */}
                                        {analytics.views.map((v: number, i: number) => (
                                            <div
                                                key={i}
                                                className="flex-1 h-full group/point relative z-10 hover:bg-white/5 transition-colors cursor-crosshair"
                                            >
                                                <div className="absolute opacity-0 group-hover/point:opacity-100 bottom-[50%] left-1/2 -translate-x-1/2 bg-slate-900 border border-blue-500/50 text-white text-xs px-3 py-2 rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none mb-4 transform -translate-y-full">
                                                    <div className="font-bold text-blue-400 mb-1">{v} visualizações</div>
                                                    <div className="text-slate-400 text-[10px]">{analytics.dates[i]}</div>
                                                </div>
                                            </div>
                                        ))}

                                    </div>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                                        <p>Sem dados para este período</p>
                                        <span className="text-xs opacity-50">Tente importar o CSV em "Otimização"</span>
                                    </div>
                                )}
                            </div>

                            {/* X-Axis Labels */}
                            {analytics && analytics.dates && analytics.dates.length > 0 && (
                                <div className="absolute bottom-0 w-full flex justify-between text-[10px] text-slate-500 font-mono">
                                    <span>{analytics.dates[0]}</span>
                                    <span>{analytics.dates[Math.floor(analytics.dates.length / 2)]}</span>
                                    <span>{analytics.dates[analytics.dates.length - 1]}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
