import React from 'react';

export const PerformanceView = () => {
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-bold text-white mb-4">Análise de Desempenho</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-slate-400 text-sm font-bold mb-2">Retenção Média</h3>
                    <div className="text-3xl font-bold text-white">45.2% <span className="text-sm text-emerald-500 font-normal">+2%</span></div>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-slate-400 text-sm font-bold mb-2">CTR de Impressões</h3>
                    <div className="text-3xl font-bold text-white">6.8% <span className="text-sm text-rose-500 font-normal">-0.5%</span></div>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-slate-400 text-sm font-bold mb-2">Novos Inscritos</h3>
                    <div className="text-3xl font-bold text-white">+125 <span className="text-sm text-emerald-500 font-normal">Hoje</span></div>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Top Videos Table */}
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-lg font-bold text-white mb-6">Top Vídeos do Mês</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="text-slate-500 border-b border-slate-800">
                                    <th className="pb-3 pl-2 font-medium">Vídeo</th>
                                    <th className="pb-3 font-medium">Views</th>
                                    <th className="pb-3 font-medium">Retenção</th>
                                    <th className="pb-3 pr-2 font-medium text-right">Receita</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {[
                                    { title: "A História Oculta do Café", views: "125K", ret: "58%", rev: "R$ 450,00" },
                                    { title: "Como os Santos Viviam?", views: "89K", ret: "62%", rev: "R$ 320,00" },
                                    { title: "O Milagre de Fátima", views: "45K", ret: "45%", rev: "R$ 150,00" },
                                    { title: "Vaticano Secrets", views: "32K", ret: "51%", rev: "R$ 110,00" },
                                    { title: "Padre Pio: A Vida", views: "28K", ret: "70%", rev: "R$ 98,00" },
                                ].map((video, i) => (
                                    <tr key={i} className="group hover:bg-slate-800/30 transition-colors">
                                        <td className="py-4 pl-2 text-white font-medium max-w-[200px] truncate">{video.title}</td>
                                        <td className="py-4 text-slate-300">{video.views}</td>
                                        <td className="py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-slate-300">{video.ret}</span>
                                                <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: video.ret }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 pr-2 text-emerald-400 font-bold text-right">{video.rev}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Conversion Funnel */}
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-6">Funil de Conversão</h3>
                    <div className="flex-1 flex flex-col justify-center space-y-2">
                        {[
                            { label: "Impressões", val: "1.2M", width: "100%", color: "bg-blue-600" },
                            { label: "Cliques (CTR 8%)", val: "96K", width: "70%", color: "bg-indigo-600" },
                            { label: "Visualizações (>30s)", val: "65K", width: "50%", color: "bg-purple-600" },
                            { label: "Novos Inscritos", val: "+850", width: "30%", color: "bg-emerald-600" },
                        ].map((step, i) => (
                            <div key={i} className="relative h-16 flex items-center">
                                {/* Funnel Shape Layer */}
                                <div
                                    className={`absolute left-1/2 -translate-x-1/2 h-full rounded-lg shadow-lg ${step.color} opacity-20`}
                                    style={{ width: step.width }}
                                ></div>
                                <div
                                    className={`absolute left-1/2 -translate-x-1/2 h-full rounded-lg border border-white/5 ${step.color} opacity-10 blur-sm`}
                                    style={{ width: step.width }}
                                ></div>

                                {/* Content Layer */}
                                <div className="z-10 w-full flex justify-between px-12 items-center">
                                    <span className="text-slate-300 font-medium text-sm">{step.label}</span>
                                    <span className="text-white font-bold text-lg">{step.val}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 text-center">
                <p className="text-slate-500 text-xs">Dados simulados para demonstração de interface.</p>
            </div>
        </div>
    );
};
