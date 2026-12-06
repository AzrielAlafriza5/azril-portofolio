import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: unknown) {
    console.error('Application error caught by ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#101510] p-6 text-[#F5F7EF]">
          <div className="liquid-glass-modal max-w-md rounded-2xl p-6 text-center">
            <div className="liquid-glass-subtle mx-auto flex h-12 w-12 items-center justify-center rounded-xl text-[#B5D45D]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-lg font-bold">
              Terjadi Gangguan Saat Memuat Data
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#A1AA9B]">
              Sistem mendeteksi kendala koneksi atau izin akses database. Silakan muat ulang halaman
              untuk menyegarkan data.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#B5D45D] px-4 py-2 text-xs font-semibold text-[#101510] hover:bg-[#DCECB8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
