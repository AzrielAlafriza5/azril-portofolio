import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const EDITOR_ACCESS_PIN = 'Azril90PRT';

export function PinModal({ isOpen, onClose, onSuccess }: PinModalProps) {
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPin('');
    setError('');
    setShowPin(false);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === EDITOR_ACCESS_PIN) {
      setError('');
      setPin('');
      onSuccess();
    } else {
      setError('PIN tidak valid. Akses halaman editor ditolak.');
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Verifikasi PIN Halaman Editor"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101510]/88 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass-modal w-full max-w-md rounded-2xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="liquid-glass-subtle flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#B5D45D]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs text-[#B5D45D]">Akses Terbatas</p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-[#F5F7EF]">
                Masuk Halaman Editor
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog PIN"
            className="liquid-glass-subtle liquid-glass-interactive inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#A1AA9B] hover:text-[#F5F7EF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#A1AA9B]">
          Halaman web ini dalam mode tampilan publik. Masukkan PIN administrator untuk membuka
          halaman editor portofolio.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="editor-pin-input"
              className="block font-mono text-xs text-[#DCECB8]"
            >
              PIN Akses Editor
            </label>
            <div className="relative mt-2">
              <input
                ref={inputRef}
                id="editor-pin-input"
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                autoComplete="off"
                placeholder="Masukkan PIN akses editor..."
                className="liquid-glass-subtle w-full rounded-lg py-3 pr-11 pl-4 font-mono text-sm text-[#F5F7EF] placeholder:text-[#A1AA9B]/50 focus:border-[#B5D45D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((prev) => !prev)}
                aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#A1AA9B] hover:text-[#F5F7EF]"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-400">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="liquid-glass-subtle liquid-glass-interactive inline-flex min-h-[42px] items-center rounded-lg px-4 py-2 text-xs font-medium text-[#A1AA9B] hover:text-[#F5F7EF]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!pin.trim()}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-[#B5D45D] px-5 py-2 text-xs font-semibold text-[#101510] transition-colors hover:bg-[#DCECB8] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Verifikasi & Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
