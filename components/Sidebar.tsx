import React from 'react';
import {
    LayoutDashboard,
    TrendingUp,
    DollarSign,
    UploadCloud,
    Wand2,
    Settings,
    LogOut,
    PlayCircle
} from 'lucide-react';
import { cn } from '../lib/utils';

// Internal Component
const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
    <button
        onClick={onClick}
        className={cn(
            "flex items-center w-full gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
            active
                ? "bg-blue-600/10 text-blue-400 shadow-[0_0_20px_-5px_rgba(37,99,235,0.3)]"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
        )}
    >
        {active && (
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full shadow-[0_0_10px_#3b82f6]" />
        )}
        <Icon size={20} className={cn("transition-transform duration-300 group-hover:scale-110", active && "text-blue-400")} />
        <span className="font-medium">{label}</span>
        {active && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-transparent opacity-0 animate-pulse" />
        )}
    </button>
);

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export const Sidebar = ({ activeTab, setActiveTab }: SidebarProps) => {
    return (
        <aside className="w-72 border-r border-slate-800/50 bg-[#020617]/80 backdrop-blur-2xl flex flex-col p-6">
            <div className="flex items-center gap-3 px-2 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
                    <PlayCircle className="text-white fill-white" size={20} />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white tracking-tight">YouTube CEO</h1>
                    <p className="text-xs text-blue-400 font-medium">Pro Edition</p>
                </div>
            </div>

            <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
                <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
                <SidebarItem icon={TrendingUp} label="Desempenho" active={activeTab === 'perf'} onClick={() => setActiveTab('perf')} />
                {/* <SidebarItem icon={DollarSign} label="Monetização" active={activeTab === 'monet'} onClick={() => setActiveTab('monet')} /> */}
                <SidebarItem icon={Wand2} label="Otimização v2" active={activeTab === 'opt'} onClick={() => setActiveTab('opt')} />
                <SidebarItem icon={UploadCloud} label="Upload e IA" active={activeTab === 'upload'} onClick={() => setActiveTab('upload')} />
            </div>

            <div className="mt-auto space-y-2">
                <SidebarItem icon={Settings} label="Configurações" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                <button className="flex items-center w-full gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">
                    <LogOut size={20} />
                    <span className="font-medium">Sair</span>
                </button>
            </div>
        </aside>
    );
};
