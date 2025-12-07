import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '../lib/utils'; // Relative import

interface MetricCardProps {
    title: string;
    value: string;
    sub: string;
    trend: string;
    trendUp: boolean;
    icon: any;
    delay: number;
    explanation?: string;
}

export const MetricCard = ({ title, value, sub, trend, trendUp, icon: Icon, delay, explanation }: MetricCardProps) => (
    <div
        className="relative group p-6 rounded-2xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-blue-500/30 hover:shadow-[0_10px_40px_-10px_rgba(37,99,235,0.2)] overflow-visible hover:z-[100]"
        style={{ animationDelay: `${delay}ms` }}
    >
        {/* Glow Effect */}
        <div className="absolute -inset-px bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-lg" />

        <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 rounded-xl bg-slate-800/50 text-blue-400 group-hover:scale-110 transition-transform duration-300 border border-slate-700/50 group-hover:border-blue-500/30">
                    <Icon size={24} />
                </div>

                <div className="flex gap-2">
                    {/* Tooltip Icon */}
                    <div className="relative group/tooltip">
                        <div className="p-1 rounded-full bg-slate-800/50 text-slate-500 hover:text-blue-400 cursor-help transition-colors border border-slate-700/50">
                            <Info size={14} className="w-3 h-3" />
                        </div>
                        {/* Tooltip Content */}
                        <div className="hidden group-hover/tooltip:block absolute top-8 right-0 w-48 p-3 bg-slate-950 border border-slate-800 rounded-lg shadow-xl z-[200] pointer-events-none">
                            <p className="text-xs text-slate-400 leading-relaxed text-center font-normal">
                                {explanation || "Sem descrição disponível."}
                            </p>
                        </div>
                    </div>

                    <span className={cn(
                        "flex items-center text-xs font-bold px-2 py-1 rounded-full border",
                        trendUp
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    )}>
                        {trend}
                    </span>
                </div>
            </div>

            <h3 className="text-slate-400 text-sm font-medium mb-1">{title}</h3>
            <div className="text-3xl font-bold text-white tracking-tight mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-300 transition-all">
                {value}
                <p className="text-xs text-slate-500">{sub}</p>
            </div>
        </div>
    </div>
);
