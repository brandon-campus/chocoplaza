import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { NEW_PASSWORD_PATH, endRecovery } from '../lib/recoveryLink';
import type { Profile, Role, Verification } from './types';

export interface SignUpInput {
  role: Exclude<Role, 'admin'>;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  /** Datos extra según el rol: negocio (business_name, category…) o domiciliario (document_id, vehicle…). */
  extra?: Record<string, string>;
}

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  /** Verificación del negocio o del domiciliario; null para comprador y admin. */
  verification: Verification | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (input: SignUpInput) => Promise<string | null>;
  /** Envía el correo con el enlace para crear una clave nueva. */
  requestPasswordReset: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

// Mensajes por código de error de Supabase Auth (más estables que el texto en inglés)
const ERRORS_BY_CODE: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Primero confirma tu correo con el enlace que te enviamos.',
  user_already_exists: 'Ya existe una cuenta con ese correo.',
  email_exists: 'Ya existe una cuenta con ese correo.',
  weak_password: 'La contraseña es muy débil. Usa al menos 8 caracteres combinando letras y números.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos en poco tiempo. Espera unos minutos y vuelve a intentarlo.',
  over_request_rate_limit: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
  email_address_invalid: 'Ese correo no es válido.',
  email_address_not_authorized: 'No pudimos enviar el correo a esa dirección. Escríbenos para ayudarte.',
  same_password: 'La contraseña nueva debe ser distinta de la anterior.',
  session_not_found: 'El enlace venció. Pide uno nuevo para cambiar la contraseña.',
  signup_disabled: 'El registro está desactivado por ahora.',
};

function translate(error: { message: string; code?: string; status?: number }) {
  if (error.code && ERRORS_BY_CODE[error.code]) return ERRORS_BY_CODE[error.code];
  if (error.status === 429) return ERRORS_BY_CODE.over_request_rate_limit;
  if (/password/i.test(error.message)) return 'La contraseña debe tener al menos 8 caracteres.';
  if (/database error/i.test(error.message)) return 'No pudimos crear tu cuenta por un error del servidor. Escríbenos si se repite.';
  return 'No pudimos completar la acción. Revisa tu conexión e intenta de nuevo.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [verification, setVerification] = useState<Verification | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  /** Usuario para el que ya se cargó el perfil. */
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionReady(true);
    });
    // No se llama a Supabase dentro del callback (puede bloquearse): solo se guarda la sesión.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  const loadProfile = useCallback(async (id: string) => {
    const { data: p } = await supabase.from('profiles').select('id, role, full_name, phone, avatar_url').eq('id', id).maybeSingle();
    let v: Verification | null = null;
    if (p?.role === 'negocio') {
      const { data } = await supabase.from('businesses').select('verification').eq('owner_id', id).maybeSingle();
      v = (data?.verification as Verification | undefined) ?? 'pendiente';
    } else if (p?.role === 'domiciliario') {
      const { data } = await supabase.from('couriers').select('verification').eq('profile_id', id).maybeSingle();
      v = (data?.verification as Verification | undefined) ?? 'pendiente';
    }
    setProfile((p as Profile | null) ?? null);
    setVerification(v);
    setLoadedFor(id);
  }, []);

  useEffect(() => {
    // Sincroniza con Supabase: el estado se actualiza después de la consulta, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    if (userId) loadProfile(userId);
  }, [userId, loadProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? translate(error) : null;
  }, []);

  const signUp = useCallback(async ({ role, email, password, fullName, phone, extra = {} }: SignUpInput) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role, full_name: fullName, phone, ...extra },
        emailRedirectTo: `${window.location.origin}/ingresar`,
      },
    });
    return error ? translate(error) : null;
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${NEW_PASSWORD_PATH}` });
    return error ? translate(error) : null;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return translate(error);
    endRecovery();
    return null;
  }, []);

  const signOut = useCallback(async () => {
    endRecovery();
    await supabase.auth.signOut();
  }, []);

  const reload = useCallback(async () => {
    if (userId) await loadProfile(userId);
  }, [userId, loadProfile]);

  const loading = !sessionReady || (userId !== undefined && loadedFor !== userId);
  // Sin sesión no se expone el perfil de la sesión anterior.
  const current = userId ? profile : null;

  return (
    <AuthContext.Provider
      value={{ session, profile: current, verification: userId ? verification : null, loading, signIn, signUp, requestPasswordReset, updatePassword, signOut, reload }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
