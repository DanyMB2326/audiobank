import { createClient } from '@supabase/supabase-js'

// Estos valores se toman de tu archivo .env (ver .env.example).
// Los sacas del panel de tu proyecto en Supabase > Project Settings > API.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Nombre del bucket de Storage donde viven los audios.
export const BUCKET = 'audios'
