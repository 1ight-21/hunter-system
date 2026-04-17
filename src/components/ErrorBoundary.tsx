import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      let isPermissionError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.error.includes('insufficient permissions')) {
            isPermissionError = true;
            errorMessage = "System Access Denied. Your hunter profile security rules prevented this action. Please ensure you are logged in correctly.";
          }
        }
      } catch (e) {
        // Not a JSON error, use default
      }

      return (
        <div className="min-h-screen bg-[#020510] flex items-center justify-center p-6 text-center">
          <div className="max-w-sm w-full space-y-6">
            <div className="w-20 h-20 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto">
              <span className="text-red-500 text-3xl font-bold">!</span>
            </div>
            <div className="space-y-2">
              <h2 className="font-['Rajdhani'] text-2xl font-bold text-white uppercase tracking-widest">System Error</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                {errorMessage}
              </p>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-[#38bdf8]/10 border border-[#38bdf8]/20 rounded-xl py-4 font-['Rajdhani'] text-sm font-bold tracking-[2px] text-[#38bdf8] uppercase hover:bg-[#38bdf8]/20 transition-all"
            >
              Restart System
            </button>
            {isPermissionError && (
              <p className="text-[10px] text-slate-600 uppercase tracking-tighter">
                Security Protocol: Level 5 Active
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
