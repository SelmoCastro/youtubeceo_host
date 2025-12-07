import React from 'react';

interface MonetizationViewProps {
    revenueData: any;
}

export const MonetizationView = ({ revenueData }: MonetizationViewProps) => {
    // Fallback if data is missing
    const rpm = revenueData?.rpm || "R$ 4,52";
    const cpm = revenueData?.cpm || "R$ 12,10";

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-2xl font-bold text-white mb-4">Monetização e Receita</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-slate-400 text-sm font-bold mb-2">RPM Médio</h3>
                    <div className="text-3xl font-bold text-white">{rpm}</div>
                </div>
                <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                    <h3 className="text-slate-400 text-sm font-bold mb-2">CPM de Reprodução</h3>
                    <div className="text-3xl font-bold text-white">{cpm}</div>
                </div>
            </div>
        </div>
    );
};
