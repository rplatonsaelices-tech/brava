/**
 * Conexión con Supabase.
 *
 * La URL del proyecto y la "publishable key" son públicas por diseño: viajan
 * al navegador de todas formas y la seguridad la ponen las reglas RLS de la
 * base de datos. Por eso pueden vivir aquí como valor por defecto.
 * Si existen variables de entorno en Vercel, tienen prioridad.
 *
 * ⚠️ NUNCA pongas aquí la "secret key" ni la "service_role key".
 */
const DEFAULT_URL = "https://nyealbjtrwlycxaalsps.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "";

export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_URL;

export const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  DEFAULT_PUBLISHABLE_KEY;

/** Sin clave, el portal funciona en modo demostración (datos de ejemplo). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
