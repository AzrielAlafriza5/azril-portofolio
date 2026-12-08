import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const ADMIN_EMAIL = 'azrilalafriza5@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface AuthErrorDiagnostic {
  code: string;
  message: string;
  isPopupOrIframeBlocked: boolean;
  canTryRedirect: boolean;
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function formatFirebaseAuthError(error: unknown): AuthErrorDiagnostic {
  const errObj = error as { code?: unknown; message?: unknown } | null;
  const code = typeof errObj?.code === 'string' ? errObj.code : '';
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : String(error ?? '');
  const inIframe = isRunningInIframe();

  switch (code) {
    case 'auth/popup-blocked':
      return {
        code,
        message: inIframe
          ? 'Pop-up login diblokir oleh browser di dalam frame pratinjau. Klik "Buka di Tab Baru" di samping untuk login Google dengan lancar.'
          : 'Pop-up login diblokir oleh browser. Izinkan pop-up untuk situs ini atau gunakan tombol "Login Mode Redirect".',
        isPopupOrIframeBlocked: true,
        canTryRedirect: !inIframe,
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message: inIframe
          ? 'Jendela login Google tertutup sebelum selesai (sering terjadi di dalam pratinjau iframe). Coba klik "Buka di Tab Baru" untuk login langsung.'
          : 'Jendela login Google ditutup sebelum proses masuk selesai. Silakan klik masuk lagi.',
        isPopupOrIframeBlocked: inIframe,
        canTryRedirect: !inIframe,
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message: 'Permintaan pop-up login sebelumnya dibatalkan. Klik tombol "Masuk Google Admin" satu kali lagi.',
        isPopupOrIframeBlocked: false,
        canTryRedirect: !inIframe,
      };
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
      return {
        code,
        message: `Domain "${host}" belum diizinkan di Firebase Auth (${code}). Tambahkan domain ini di Firebase Console -> Authentication -> Settings -> Authorized domains.`,
        isPopupOrIframeBlocked: false,
        canTryRedirect: false,
      };
    }
    case 'auth/operation-not-allowed':
      return {
        code,
        message: `Provider Google Sign-In belum aktif di Firebase Console (${code}). Aktifkan Google di Authentication -> Sign-in method.`,
        isPopupOrIframeBlocked: false,
        canTryRedirect: false,
      };
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return {
        code,
        message: `Browser membatasi penyimpanan sesi login di lingkungan ini (${code}). Buka Editor di tab baru untuk masuk.`,
        isPopupOrIframeBlocked: true,
        canTryRedirect: !inIframe,
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: `Koneksi jaringan gagal saat menghubungi Google/Firebase (${code}). Periksa koneksi internet lalu coba lagi.`,
        isPopupOrIframeBlocked: false,
        canTryRedirect: false,
      };
    case 'auth/internal-error':
      return {
        code,
        message: inIframe
          ? `Terjadi kendala internal otentikasi di dalam frame pratinjau (${code}). Gunakan "Buka di Tab Baru" untuk login langsung.`
          : `Terjadi kendala internal otentikasi (${code}). Coba gunakan "Login Mode Redirect" atau muat ulang halaman.`,
        isPopupOrIframeBlocked: inIframe,
        canTryRedirect: !inIframe,
      };
    default:
      return {
        code: code || 'unknown',
        message: code
          ? `Gagal masuk dengan Google (${code}). ${inIframe ? 'Jika pratinjau memblokir pop-up, coba klik "Buka di Tab Baru".' : rawMessage}`
          : `Gagal masuk dengan Google. ${rawMessage || 'Silakan coba lagi atau buka di tab baru.'}`,
        isPopupOrIframeBlocked: inIframe,
        canTryRedirect: !inIframe,
      };
  }
}

