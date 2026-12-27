/* ==========================================================================
   SONDAGE D'INTÉRÊT - KIZUNA FEST
   Valide le formulaire mobile-friendly et envoie les réponses vers Supabase.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("surveyForm");
  const feedback = document.getElementById("surveyFeedback");
  const submitBtn = document.getElementById("submitSurveyBtn");

  if (!form || !feedback || !submitBtn) return;

  const showFeedback = (message, type) => {
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const pseudo = form.pseudo.value.trim() || null;
    const age_range = form.age_range.value;
    const budget = form.budget.value;
    const interest_level = form.interest_level.value;
    const attendance_likelihood = form.attendance_likelihood.value;
    const suggestions = form.suggestions.value.trim() || null;

    const interests = Array.from(
      form.querySelectorAll('input[name="interests"]:checked')
    ).map((el) => el.value);

    const favorite_activities = Array.from(
      form.querySelectorAll('input[name="favorite_activities"]:checked')
    ).map((el) => el.value);

    // Validations simples
    if (!age_range || !budget || !interest_level || !attendance_likelihood) {
      showFeedback("Merci de remplir tous les champs obligatoires (*).", "error");
      return;
    }

    if (interests.length === 0) {
      showFeedback("Sélectionne au moins un centre d'intérêt.", "error");
      return;
    }

    if (favorite_activities.length === 0) {
      showFeedback("Sélectionne au moins une activité préférée.", "error");
      return;
    }

    // Vérification si Supabase est configuré
    if (!window.isSupabaseConfigured || !window.kizunaSupabase) {
      showFeedback(
        "Le sondage est prêt, mais Supabase n'est pas encore connecté (voir GUIDE_MODIFICATION.md).",
        "error"
      );
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Envoi en cours...";
    showFeedback("", "");

    try {
      const { error } = await window.kizunaSupabase
        .from("survey_responses")
        .insert([
          {
            pseudo,
            age_range,
            interests,
            interest_level,
            attendance_likelihood,
            favorite_activities,
            budget,
            suggestions,
          },
        ]);

      if (error) throw error;

      form.reset();
      showFeedback(
        "Merci ! Ta réponse a bien été enregistrée pour aider à construire Kizuna Fest.",
        "success"
      );
    } catch (err) {
      console.error("Erreur envoi sondage :", err);
      showFeedback(
        "Une erreur est survenue lors de l'envoi. Vérifie ta connexion et réessaie.",
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Envoyer ma réponse";
    }
  });
});