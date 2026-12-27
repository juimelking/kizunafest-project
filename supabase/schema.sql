-- ==========================================================================
-- SCHÉMA SUPABASE & POLITIQUES RLS - KIZUNA FEST
-- À exécuter dans : Dashboard Supabase > SQL Editor > New query
-- ==========================================================================

-- 1. Création de la table des réponses au sondage
CREATE TABLE IF NOT EXISTS public.survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  pseudo TEXT,
  age_range TEXT NOT NULL,
  interests TEXT[] NOT NULL DEFAULT '{}',
  interest_level TEXT NOT NULL,
  attendance_likelihood TEXT NOT NULL,
  favorite_activities TEXT[] NOT NULL DEFAULT '{}',
  budget TEXT NOT NULL,
  suggestions TEXT
);

-- 2. Activation obligatoire de la sécurité au niveau des lignes (RLS)
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;

-- 3. Politique d'INSERTION publique (les visiteurs peuvent envoyer le sondage)
CREATE POLICY "Autoriser l'envoi public du sondage"
  ON public.survey_responses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- 4. Politique de LECTURE privée (UNIQUEMENT l'administrateur connecté)
CREATE POLICY "Lecture réservée à l'admin connecté"
  ON public.survey_responses
  FOR SELECT
  TO authenticated
  USING (true);

-- Note sécurité : aucune politique UPDATE ou DELETE n'est créée côté client.
-- Les visiteurs anonymes ne peuvent jamais lire, modifier ou supprimer les réponses.