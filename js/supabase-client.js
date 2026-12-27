/* ==========================================================================
   CLIENT SUPABASE - KIZUNA FEST
   Remplace SUPABASE_URL et SUPABASE_ANON_KEY par tes vraies clés publiques
   (Project Settings > API dans ton tableau de bord Supabase).
   NE METS JAMAIS LA CLÉ SECRÈTE (service_role) ICI !
   ========================================================================== */

const SUPABASE_URL = "https://ayclpjsyjsormpbiqkjb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ySBqIE3hGOzpgJUCrGdqiQ_GE97p7Xw";

window.isSupabaseConfigured =
  !SUPABASE_URL.includes("REMPLACE_PAR") &&
  !SUPABASE_ANON_KEY.includes("REMPLACE_PAR") &&
  typeof window.supabase !== "undefined";

window.kizunaSupabase = window.isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;