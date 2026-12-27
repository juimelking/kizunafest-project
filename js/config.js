/* ==========================================================================
   CONFIGURATION CENTRALISÉE - KIZUNA FEST
   Modifie ce fichier pour mettre à jour les textes, images, activités,
   dates, lieux et liens WhatsApp sans toucher au HTML.
   ========================================================================== */

window.KIZUNA_CONFIG = {
  event: {
    name: "KIZUNA FEST",
    tagline: "Une passion. Mille univers. Un premier lien.",
    shortDescription:
      "Un festival immersif, festif et communautaire imaginé pour rassembler les passionnés de culture japonaise, d'anime, de mangas, de cosplay, de jeux vidéo et d'illustration.",
    concept:
      "Kizuna Fest (Kizuna = « lien » en japonais) est né de l'envie de créer un espace de rencontre authentique pour la communauté otaku et créative d'Abidjan.",
    goal:
      "Mesurer l'intérêt du public, construire un programme qui ressemble à la communauté et préparer une première édition mémorable.",
    community:
      "Que tu sois cosplayer, gamer, illustrateur, fan de manga, de Vocaloid ou simplement curieux, tu as ta place parmi nous.",
  },

  // Vérifie que les noms correspondent exactement à tes fichiers dans assets/images/
  assets: {
    poster: "assets/images/affiche-kizuna.jpg",
    logo: "assets/images/logo-kizuna.jpg",
  },

  // Informations pratiques
  practicalInfo: [
    {
      label: "Date",
      value: "Mars – Avril 2027",
      status: "en examination(vos avis pemettront de mieux organiser)",
    },
    {
      label: "Lieu",
      value: "Lieu en cours de sélection (agora anani en liste)",
      status: "actuellement indisponible",
    },
    {
      label: "Horaires",
      value: "sera communiqué prochainement",
      status: "actuellement indisponible",
    },
    {
      label: "Participation",
      value: "Conditions en cours d'élaboration",
      status: "actuellement indisponible",
    },
    {
      label: "Tarif d'entrée",
      value: "En cours d'étude selon le sondage",
      status: "indéterminé",
    },
  ],

  // Activités envisagées (facilement modifiables)
  activities: [
    {
      title: "Cosplay",
      description: "Défilé, rencontres entre cosplayers et espace photo dédié.",
      status: "En préparation",
    },
    {
      title: "Game & Tournoi",
      description: "Tournois amicaux, bornes free-play et défis rétro/modernes.",
      status: "En préparation",
    },
    {
      title: "Illustration Challenge",
      description: "Défis de dessin, exposition de créations et mise en avant des artistes.",
      status: "En préparation",
    },
    {
      title: "Concours & Animations",
      description: "Blind tests, quiz anime/manga et défis sur scène.",
      status: "À l'étude",
    },
    {
      title: "Karaoké",
      description: "Openings cultes, endings et classiques de la J-Pop.",
      status: "À l'étude",
    },
    {
      title: "Culture Anime & Manga",
      description: "Discussions, recommandations, projections et espace chill.",
      status: "À l'étude",
    },
    {
      title: "Stands & Expositions",
      description: "Créateurs locaux, illustrations, goodies et artisanat inspiré du Japon.",
      status: "À l'étude",
    },
  ],

  // Intégration WhatsApp (numéro repris depuis l'affiche : +225 65 17 61 07)
  whatsapp: {
    organizerPhone: "22565176107",
    organizerMessage: "Bonjour ! Je vous contacte à propos de Kizuna Fest.",
    organizerLabel: "Contacter l'organisateur",

    // Remplace par le lien d'invitation officiel du groupe WhatsApp
    communityInviteUrl: "https://chat.whatsapp.com/EkwM4Wjv89n2uFyEDBXjP6?s=cl&p=i&iam=2",
    communityLabel: "Rejoindre la communauté",
  },
};