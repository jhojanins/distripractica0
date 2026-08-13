import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types/database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Faltan NEXT_PUBLIC_SUPABASE_URL y/o NEXT_PUBLIC_SUPABASE_ANON_KEY. Copia .env.example a .env.local en tu app y completa los valores."
  );
}

/** Cliente Supabase para uso en browser/cliente y en server components, con la anon key (respeta RLS). */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
