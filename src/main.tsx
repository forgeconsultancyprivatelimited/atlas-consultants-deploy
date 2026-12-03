import './index.css';
import React, { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './context/AuthContext';
import { CrmProvider } from './context/CrmContext';
import App from './App.tsx';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering failure.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#08090C] text-[#F3F5F8] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-[#171A20] border border-[#303744] rounded-xl p-8 space-y-4">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#C7A45A]">
              ATLAS SYSTEM RECOVERY
            </div>
            <h1 className="text-xl font-bold text-white">Application Initialization Error</h1>
            <p className="text-xs text-slate-300 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#C7A45A] text-[#08090C] text-xs font-bold uppercase tracking-wider rounded-lg cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root mount element "#root" was not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <RootErrorBoundary>
      <AuthProvider>
        <CrmProvider>
          <App />
        </CrmProvider>
      </AuthProvider>
    </RootErrorBoundary>
  </StrictMode>
);
