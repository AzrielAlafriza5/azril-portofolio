import { SupabaseClient, createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const ADMIN_EMAIL =
  (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() || 'azrilalafriza5@gmail.com';

export const MEDIA_BUCKET = 'portfolio-media';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AuthErrorDiagnostic {
  code: string;
  message: string;
  isPopupOrIframeBlocked: boolean;
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function formatSupabaseAuthError(error: unknown): AuthErrorDiagnostic {
  const errObj = error as { code?: unknown; message?: unknown; status?: unknown } | null;
  const code = typeof errObj?.code === 'string' ? errObj.code : '';
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof errObj?.message === 'string'
        ? errObj.message
        : String(error ?? '');
  const lower = rawMessage.toLowerCase();
  const inIframe = isRunningInIframe();

  if (!isSupabaseConfigured) {
    return {
      code: 'supabase/not-configured',
      message:
        'Supabase belum dikonfigurasi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY pada environment variable.',
      isPopupOrIframeBlocked: false,
    };
  }

  if (lower.includes('invalid login credentials')) {
    return {
      code: code || 'invalid_credentials',
      message:
        'Email atau password admin Supabase salah. Pastikan akun sudah dibuat di Supabase -> Authentication -> Users.',
      isPopupOrIframeBlocked: false,
    };
  }

  if (lower.includes('email not confirmed')) {
    return {
      code: code || 'email_not_confirmed',
      message:
        'Email akun admin belum terkonfirmasi di Supabase. Aktifkan "Auto Confirm User" saat membuat user atau konfirmasi email Anda.',
      isPopupOrIframeBlocked: false,
    };
  }

  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return {
      code: code || 'provider_not_enabled',
      message:
        'Provider Google OAuth belum diaktifkan di Supabase -> Authentication -> Providers. Anda bisa masuk langsung memakai Email & Password di sebelah.',
      isPopupOrIframeBlocked: false,
    };
  }

  if (lower.includes('redirect') && lower.includes('not allowed')) {
    return {
      code: code || 'redirect_not_allowed',
      message: `URL halaman ini belum ditambahkan di Supabase -> Authentication -> URL Configuration (Redirect URLs).`,
      isPopupOrIframeBlocked: false,
    };
  }

  if (lower.includes('fetch') || lower.includes('network')) {
    return {
      code: code || 'network_error',
      message: 'Gagal terhubung ke server Supabase. Periksa koneksi internet dan VITE_SUPABASE_URL Anda.',
      isPopupOrIframeBlocked: false,
    };
  }

  return {
    code: code || 'auth_error',
    message: rawMessage || 'Gagal masuk ke Supabase. Periksa kembali akun admin Anda.',
    isPopupOrIframeBlocked: inIframe,
  };
}
