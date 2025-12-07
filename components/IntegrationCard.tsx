import React from 'react';
import { cn } from '../lib/utils';
import { Plug } from 'lucide-react';

interface IntegrationCardProps {
    name: string;
    icon: any;
    status: 'active' | 'inactive';
    onClick: () => void;
    layout?: 'row' | 'grid';
}

export const IntegrationCard = ({ name, icon, status, onClick, layout = 'row' }: IntegrationCardProps) => {
    // Grid Layout (For Config Tab)
    if (layout === 'grid') {
        return (
            <div
                onClick={onClick}
                className="group relative flex flex-col items-center justify-center p-6 rounded-2xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-md hover:bg-slate-800/60 hover:border-blue-500/30 transition-all duration-300 cursor-pointer hover:-translate-y-2 aspect-square"
            >
                <div className="absolute top-3 right-3">
                    <div className={cn(
                        "w-2 h-2 rounded-full shadow-[0_0_10px_currentColor]",
                        status === 'active' ? "bg-emerald-500 text-emerald-500" : "bg-slate-600 text-slate-600"
                    )} />
                </div>

                <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 group-hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.5)] transition-all duration-300">
                    {icon}
                </div>

                <h4 className="text-white font-bold text-lg group-hover:text-blue-400 transition-colors">{name}</h4>
                <span className="text-xs text-slate-500 mt-1">{status === 'active' ? 'Conectado' : 'Configurar'}</span>
            </div>
        );
    }

    // Row Layout (Minimalist - For Dashboard Home)
    return (
        <div
            onClick={onClick}
            className="group flex items-center justify-between p-4 rounded-xl border border-slate-800/60 bg-slate-900/40 backdrop-blur-md hover:bg-slate-800/60 hover:border-blue-500/30 transition-all cursor-pointer"
        >
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    {icon}
                </div>
                <div>
                    <h4 className="text-white font-medium group-hover:text-blue-400 transition-colors">{name}</h4>
                    <span className="text-xs text-slate-500">{status === 'active' ? 'Conectado' : 'Configurar'}</span>
                </div>
            </div>
            <div className={cn(
                "w-2 h-2 rounded-full shadow-[0_0_10px_currentColor]",
                status === 'active' ? "bg-emerald-500 text-emerald-500" : "bg-slate-600 text-slate-600"
            )} />
        </div>
    );
};
