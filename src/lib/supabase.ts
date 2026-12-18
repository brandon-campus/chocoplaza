import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import './recoveryLink'; // lee el enlace de recuperación antes de que el cliente limpie la URL

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY. Copia .env.example a .env.local y complétalo.');
}

// Tipos de la base en database.types.ts: regenerarlos después de cada migración.
export const supabase = createClient<Database>(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

/** Modo demo: los paneles se ven sin iniciar sesión (prototipo para el cliente). */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
