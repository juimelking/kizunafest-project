/* ==========================================================================
   LOGIQUE PRINCIPALE - KIZUNA FEST
   Injecte les données de config.js, applique l'affiche floutée en fond,
   gère le menu mobile et configure les deux bulles WhatsApp.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.KIZUNA_CONFIG;
  if (!cfg) {
    console.error("KIZUNA_CONFIG introuvable. Vérifie que js/config.js est chargé.");
    return;
  }

  // 1. Fond d'affiche flouté + Logo + Affiche Hero
  const posterBg = document.getElementById("posterBg");
  if (posterBg && cfg.assets?.poster) {
    posterBg.style.backgroundImage = `url('${cfg.assets.poster}')`;
  }

  const headerLogo = document.getElementById("headerLogo");
  if (headerLogo && cfg.assets?.logo) {
    headerLogo.src = cfg.assets.logo;
  }

  const heroPoster = document.getElementById("heroPoster");
  if (heroPoster && cfg.assets?.poster) {
    heroPoster.src = cfg.assets.poster;
  }

  // 2. Textes principaux
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  };

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  setText("headerBrandName", cfg.event.name);
  setText("heroTitle", cfg.event.name);
  setText("heroTagline", cfg.event.tagline);
  setText("heroDesc", cfg.event.shortDescription);
  setText("conceptText", cfg.event.concept);
  setText("goalText", cfg.event.goal);
  setText("communityText", cfg.event.community);
  setText("currentYear", new Date().getFullYear());

  // 3. Injection des activités
  const activitiesGrid = document.getElementById("activitiesGrid");
  if (activitiesGrid && Array.isArray(cfg.activities)) {
    activitiesGrid.innerHTML = cfg.activities
      .map(
        (item) => `
        <article class="glass-card">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <span class="status-badge">${escapeHtml(item.status || "À l'étude")}</span>
        </article>
      `
      )
      .join("");
  }

  // 4. Injection des informations pratiques
  const practicalGrid = document.getElementById("practicalGrid");
  if (practicalGrid && Array.isArray(cfg.practicalInfo)) {
    practicalGrid.innerHTML = cfg.practicalInfo
      .map(
        (info) => `
        <article class="glass-card practical-card">
          <div class="practical-label">${escapeHtml(info.label)}</div>
          <div class="practical-value">${escapeHtml(info.value)}</div>
          ${info.status ? `<span class="status-badge">${escapeHtml(info.status)}</span>` : ""}
        </article>
      `
      )
      .join("");
  }

  // 5. Configuration des deux bulles WhatsApp
  const waOrganizerBtn = document.getElementById("waOrganizerBtn");
  const waOrganizerLabel = document.getElementById("waOrganizerLabel");
  if (waOrganizerBtn && cfg.whatsapp) {
    const phone = String(cfg.whatsapp.organizerPhone || "").trim();
    if (!phone || phone.includes("REMPLACE_PAR")) {
      waOrganizerBtn.style.display = "none";
    } else {
      const encodedMsg = encodeURIComponent(
        cfg.whatsapp.organizerMessage || "Bonjour ! Je vous contacte à propos de Kizuna Fest."
      );
      waOrganizerBtn.href = `https://wa.me/${phone}?text=${encodedMsg}`;
      if (waOrganizerLabel && cfg.whatsapp.organizerLabel) {
        waOrganizerLabel.textContent = cfg.whatsapp.organizerLabel;
      }
    }
  }

  const waCommunityBtn = document.getElementById("waCommunityBtn");
  const waCommunityLabel = document.getElementById("waCommunityLabel");
  if (waCommunityBtn && cfg.whatsapp) {
    const inviteUrl = String(cfg.whatsapp.communityInviteUrl || "").trim();
    if (!inviteUrl || inviteUrl.includes("REMPLACE_PAR")) {
      waCommunityBtn.style.display = "none";
    } else {
      waCommunityBtn.href = inviteUrl;
      if (waCommunityLabel && cfg.whatsapp.communityLabel) {
        waCommunityLabel.textContent = cfg.whatsapp.communityLabel;
      }
    }
  }

  // 6. Menu mobile (hamburger)
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggle && mainNav) {
    const closeMenu = () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Ferme le menu automatiquement après un clic sur un lien
    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Ferme le menu avec Échap ou un clic en dehors
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mainNav.classList.contains("open")) {
        closeMenu();
      }
    });

    document.addEventListener("click", (e) => {
      if (
        mainNav.classList.contains("open") &&
        !mainNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  }
});