import React from 'react';
import { Search, Bell } from 'lucide-react';

export const Header = () => {
    return (
        <header className="sticky top-0 z-20 px-8 py-5 flex items-center justify-between bg-[#020617]/80 backdrop-blur-md border-b border-slate-800/50">
            <div>
                <h2 className="text-2xl font-bold text-white">Bem-vindo de volta, Selmo! 👋</h2>
                <p className="text-slate-400 text-sm">Aqui está o resumo do seu canal hoje.</p>
            </div>

            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Pesquisar vídeo, script ou insight..."
                        className="pl-10 pr-4 py-2 rounded-full bg-slate-900/50 border border-slate-700/50 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all w-80"
                    />
                </div>
                <button className="relative p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#020617]" />
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 p-[2px] cursor-pointer hover:scale-105 transition-transform relative group">
                    <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center overflow-hidden">
                        <img src="https://github.com/shadcn.png" alt="User" className="w-full h-full object-cover" />
                    </div>
                    {/* Status Ring */}
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-[#020617] rounded-full" title="Sistema Online"></div>

                    {/* Dropdown Menu (Hover based for prototype) */}
                    <div className="absolute top-full right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all transform origin-top-right z-50">
                        <div className="p-2 space-y-1">
                            <button className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg hover:text-white transition-colors">Meu Perfil</button>
                            <button className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg hover:text-white transition-colors">Plano/Cobrança</button>
                            <div className="h-px bg-slate-800 my-1"></div>
                            <button className="w-full text-left px-3 py-2 text-sm text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors">Sair</button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};
