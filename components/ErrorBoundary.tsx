import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    moduleName?: string;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;

            return (
                <div className="flex flex-col items-center justify-center p-8 bg-slate-900/50 rounded-2xl border border-rose-900/30 text-rose-200 min-h-[200px]">
                    <AlertTriangle className="w-10 h-10 text-rose-500 mb-4" />
                    <h3 className="text-lg font-bold mb-2">Erro no Módulo {this.props.moduleName || "Desconhecido"}</h3>
                    <p className="text-sm text-rose-300/70 text-center max-w-sm mb-4">
                        Ocorreu um problema ao carregar este componente. O resto do aplicativo continua funcionando.
                    </p>
                    <button
                        onClick={() => this.setState({ hasError: false })}
                        className="px-4 py-2 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-medium rounded-lg transition-colors border border-rose-500/30"
                    >
                        Tentar Novamente
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
