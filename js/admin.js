/* ==========================================================================
   LOGIQUE DU TABLEAU DE BORD ADMIN - KIZUNA FEST
   Authentification via Supabase Auth + calcul des statistiques en direct.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.KIZUNA_CONFIG;

  // Applique l'affiche floutée et le logo aussi sur la page admin
  const posterBg = document.getElementById("posterBg");
  if (posterBg && cfg?.assets?.poster) {
    posterBg.style.backgroundImage = `url('${cfg.assets.poster}')`;
  }
  const headerLogo = document.getElementById("headerLogo");
  if (headerLogo && cfg?.assets?.logo) {
    headerLogo.src = cfg.assets.logo;
  }

  const loginSection = document.getElementById("loginSection");
  const dashboardSection = document.getElementById("dashboardSection");
  const loginForm = document.getElementById("loginForm");
  const loginFeedback = document.getElementById("loginFeedback");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const dashboardFeedback = document.getElementById("dashboardFeedback");
  const adminUserEmail = document.getElementById("adminUserEmail");

  let lastRows = [];

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const showDashboardFeedback = (msg, type = "error") => {
    if (!dashboardFeedback) return;
    dashboardFeedback.textContent = msg;
    dashboardFeedback.className = msg ? `form-feedback ${type}` : "form-feedback";
  };

  const showLoginFeedback = (msg, type = "error") => {
    loginFeedback.textContent = msg;
    loginFeedback.className = `form-feedback ${type}`;
  };

  if (!window.isSupabaseConfigured || !window.kizunaSupabase) {
    showLoginFeedback(
      "Supabase n'est pas encore configuré dans js/supabase-client.js.",
      "error"
    );
    loginBtn.disabled = true;
    return;
  }

  const sb = window.kizunaSupabase;

  const setView = (user) => {
    if (user) {
      loginSection.classList.add("hidden");
      dashboardSection.classList.remove("hidden");
      adminUserEmail.textContent = `Connecté : ${user.email}`;
      loadStats();
    } else {
      dashboardSection.classList.add("hidden");
      loginSection.classList.remove("hidden");
    }
  };

  // Vérifie si une session est déjà active
  sb.auth.getSession().then(({ data }) => {
    setView(data?.session?.user || null);
  });

  // Connexion
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    loginBtn.disabled = true;
    loginBtn.textContent = "Connexion...";
    showLoginFeedback("", "");

    const { data, error } = await sb.auth.signInWithPassword({ email, password });

    loginBtn.disabled = false;
    loginBtn.textContent = "Se connecter";

    if (error) {
      showLoginFeedback("Email ou mot de passe incorrect.", "error");
      return;
    }

    setView(data.user);
  });

  // Déconnexion
  logoutBtn.addEventListener("click", async () => {
    await sb.auth.signOut();
    setView(null);
  });

  // Actualiser
  refreshBtn.addEventListener("click", loadStats);

  // Export CSV
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", () => {
      if (lastRows.length === 0) {
        showDashboardFeedback("Aucune réponse à exporter pour le moment.", "error");
        return;
      }

      const headers = [
        "Date",
        "Pseudo",
        "Tranche d'âge",
        "Centres d'intérêt",
        "Niveau d'intérêt",
        "Probabilité",
        "Activités préférées",
        "Budget",
        "Suggestions",
      ];

      const escapeCsv = (val) => {
        const text = Array.isArray(val) ? val.join("; ") : String(val ?? "");
        return `"${text.replace(/"/g, '""')}"`;
      };

      const csvLines = [
        headers.map(escapeCsv).join(","),
        ...lastRows.map((r) =>
          [
            new Date(r.created_at).toLocaleString("fr-FR"),
            r.pseudo || "Anonyme",
            r.age_range,
            r.interests,
            r.interest_level,
            r.attendance_likelihood,
            r.favorite_activities,
            r.budget,
            r.suggestions || "",
          ]
            .map(escapeCsv)
            .join(",")
        ),
      ];

      const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `kizuna-fest-sondage-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showDashboardFeedback("Export CSV téléchargé.", "success");
    });
  }

  // Utilitaires de comptage
  const countBy = (items, getter) => {
    const counts = {};
    items.forEach((item) => {
      const val = getter(item);
      if (Array.isArray(val)) {
        val.forEach((v) => {
          if (v) counts[v] = (counts[v] || 0) + 1;
        });
      } else if (val) {
        counts[val] = (counts[val] || 0) + 1;
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  };

  const renderBarChart = (containerId, entries, totalBase) => {
    const el = document.getElementById(containerId);
    if (!el) return;

    if (entries.length === 0) {
      el.innerHTML = `<p class="empty-state">Aucune donnée pour le moment.</p>`;
      return;
    }

    el.innerHTML = entries
      .map(([label, count]) => {
        const pct = totalBase > 0 ? Math.round((count / totalBase) * 100) : 0;
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span class="bar-label">${escapeHtml(label)}</span>
              <span class="bar-count">${count} (${pct}%)</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  };

  async function loadStats() {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "Chargement...";
    showDashboardFeedback("", "");

    const { data: rows, error } = await sb
      .from("survey_responses")
      .select("*")
      .order("created_at", { ascending: false });

    refreshBtn.disabled = false;
    refreshBtn.textContent = "Actualiser";

    if (error) {
      console.error("Erreur lecture stats :", error);
      showDashboardFeedback(
        "Impossible de charger les résultats. Vérifie les politiques RLS et ta connexion.",
        "error"
      );
      return;
    }

    lastRows = rows || [];
    const total = lastRows.length;
    document.getElementById("kpiTotal").textContent = total;

    const highInterest = lastRows.filter(
      (r) => r.interest_level === "Très intéressé(e)"
    ).length;
    document.getElementById("kpiHighInterest").textContent =
      total > 0 ? `${Math.round((highInterest / total) * 100)}%` : "0%";

    const certain = lastRows.filter(
      (r) => r.attendance_likelihood === "Certain(e) de venir"
    ).length;
    document.getElementById("kpiCertain").textContent =
      total > 0 ? `${Math.round((certain / total) * 100)}%` : "0%";

    const activityCounts = countBy(lastRows, (r) => r.favorite_activities);
    document.getElementById("kpiTopActivity").textContent =
      activityCounts.length > 0 ? activityCounts[0][0] : "—";

    renderBarChart("chartInterestLevel", countBy(lastRows, (r) => r.interest_level), total);
    renderBarChart("chartAttendance", countBy(lastRows, (r) => r.attendance_likelihood), total);
    renderBarChart("chartActivities", activityCounts, total);
    renderBarChart("chartBudgets", countBy(lastRows, (r) => r.budget), total);
    renderBarChart("chartAgeRange", countBy(lastRows, (r) => r.age_range), total);
    renderBarChart("chartInterests", countBy(lastRows, (r) => r.interests), total);

    // Suggestions
    const suggestionsList = document.getElementById("suggestionsList");
    const withSuggestions = lastRows.filter((r) => r.suggestions && r.suggestions.trim() !== "");

    if (withSuggestions.length === 0) {
      suggestionsList.innerHTML = `<p class="empty-state">Aucune suggestion pour le moment.</p>`;
    } else {
      suggestionsList.innerHTML = withSuggestions
        .slice(0, 15)
        .map((r) => {
          const author = escapeHtml(r.pseudo ? r.pseudo : "Anonyme");
          const date = escapeHtml(new Date(r.created_at).toLocaleDateString("fr-FR"));
          return `
            <div class="suggestion-item">
              <p>${escapeHtml(r.suggestions)}</p>
              <span class="suggestion-meta">${author} • ${date}</span>
            </div>
          `;
        })
        .join("");
    }
  }
});