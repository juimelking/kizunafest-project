# Guide de modification — Kizuna Fest

Ce site est conçu pour être **facilement modifiable**, sans casser le design. La majorité des changements se font dans un seul fichier : `js/config.js`.

---

## 0. Architecture du projet (quel fichier fait quoi ?)

| Fichier | Rôle |
| --- | --- |
| `js/config.js` | **Fichier principal de contenu** : textes, images, infos pratiques, activités, liens WhatsApp. |
| `js/supabase-client.js` | Connexion à Supabase (URL du projet et clé publique `anon`). |
| `index.html` | Structure de la page publique et champs du formulaire de sondage. |
| `admin.html` | Structure du tableau de bord organisateur (connexion + statistiques). |
| `js/main.js` | Injecte les données de `config.js` dans `index.html` et gère le menu mobile. |
| `j
s/survey.js` | Valide et envoie les réponses du sondage vers Supabase. |
| `js/admin.js` | Gère la connexion admin, les graphiques, l'export CSV et les suggestions. |
| `css/variables.css` | **Palette de couleurs, polices, flou et assombrissement de l'affiche de fond.** |
| `css/style.css` | Mise en page générale (en-tête, hero, sections, pied de page). |
| `css/components.css` | Cartes verre dépoli, boutons, formulaire, bulles WhatsApp flottantes. |
| `css/admin.css` | Styles du tableau de bord organisateur. |
| `supabase/schema.sql` | Script SQL à exécuter une fois dans Supabase pour créer la table et sa sécurité (RLS). |

---

## 1. Remplacer l'affiche et le logo

1. Place tes fichiers dans `assets/images/` :
   - Affiche officielle : `assets/images/affiche-kizuna.jpg`
   - Logo : `assets/images/logo-kizuna.jpg`
2. Si tes fichiers ont un autre nom ou une autre extension (ex. `.png`, `.webp`), modifie la section `assets` dans `js/config.js` :
   ```js
   assets: {
     poster: "assets/images/mon-affiche.webp",
     logo: "assets/images/mon-logo.png",
   },
   ```
   Pense aussi à mettre à jour le `<link rel="icon">` et `<img id="headerLogo">` dans `index.html` et `admin.html` pour éviter un bref flash de l'ancienne image au chargement.

> **Conseil performance :** `assets/images/logo-kizuna.jpg` pèse actuellement ~4,3 Mo alors qu'il s'affiche en `40x40 px` dans l'en-tête. Pense à le compresser (ex. en `200x200 px`, < 50 Ko) pour accélérer le chargement sur mobile.

---

## 2. Modifier les textes de présentation

Dans `js/config.js`, modifie la section `event` :
```js
event: {
  name: "KIZUNA FEST",
  tagline: "Une passion. Mille univers. Un premier lien.",
  shortDescription: "Ta description courte dans le Hero...",
  concept: "Texte de la carte Le concept...",
  goal: "Texte de la carte Notre objectif...",
  community: "Texte de la carte La communauté...",
},
```

---

## 3. Mettre à jour les informations pratiques (date, lieu, tarif...)

Dans `js/config.js`, modifie le tableau `practicalInfo`. Chaque objet crée une carte dans la section **Informations pratiques** :
```js
practicalInfo: [
  {
    label: "Date",
    value: "Samedi 10 Avril 2027",
    status: "Confirmé", // Laisse "" pour masquer le badge jaune
  },
  // Ajoute ou supprime des blocs librement
],
```

---

## 4. Ajouter, modifier ou supprimer des activités

Dans `js/config.js`, modifie le tableau `activities` :
```js
activities: [
  {
    title: "Tournoi Smash Bros",
    description: "Tournoi amical ouvert à tous avec lots à gagner.",
    status: "Confirmé", // Ex: "En préparation", "À l'étude", "Confirmé"
  },
],
```

> **Important :** Si tu veux que cette nouvelle activité apparaisse aussi comme choix dans le sondage, ajoute une case à cocher dans `index.html` à l'intérieur de `#activitiesCheckGroup` :
> ```html
> <label class="chip-check"><input type="checkbox" name="favorite_activities" value="Tournoi Smash Bros" /><span>Tournoi Smash Bros</span></label>
> ```

---

## 5. Configurer les deux bulles WhatsApp

Dans `js/config.js`, modifie la section `whatsapp` :
```js
whatsapp: {
  organizerPhone: "22565176107", // Indicatif pays + numéro, sans "+" ni espaces
  organizerMessage: "Bonjour ! Je vous contacte à propos de Kizuna Fest.",
  organizerLabel: "Contacter l'organisateur",

  communityInviteUrl: "https://chat.whatsapp.com/TON_VRAI_LIEN",
  communityLabel: "Rejoindre la communauté",
},
```
- Tant que `communityInviteUrl` contient `REMPLACE_PAR` (ou est vide), la bulle **Rejoindre la communauté** reste masquée automatiquement pour ne pas envoyer les visiteurs vers un lien cassé.

---

## 6. Personnaliser les couleurs, le flou et les polices

Ouvre `css/variables.css` :
- **Couleurs principales** : `--color-primary` (rouge), `--color-secondary` (jaune or), `--color-accent` (bleu).
- **Fond et lisibilité** :
  - `--bg-blur: 12px;` : intensité du flou de l'affiche en arrière-plan.
  - `--bg-overlay: rgba(10, 22, 40, 0.55);` : opacité du voile sombre par-dessus l'affiche (augmente vers `0.75` si le texte manque de contraste).
- **Polices** : modifie `--font-display` et `--font-body` (et le lien Google Fonts dans `index.html` et `admin.html` si tu changes de police).

---

## 7. Connecter Supabase (Sondage + Espace organisateur)

1. Crée un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor > New query**, copie-colle tout le contenu de `supabase/schema.sql` et clique sur **Run**.
3. Dans **Project Settings > API**, récupère :
   - **Project URL**
   - **anon / public key**
4. Colle ces deux valeurs dans `js/supabase-client.js` :
   ```js
   const SUPABASE_URL = "https://ton-id.supabase.co";
   const SUPABASE_ANON_KEY = "ta-cle-anon-publique";
   ```
   > ⚠️ **Sécurité :** Ne mets **jamais** la clé `service_role` dans le code du site ! Seule la clé `anon` est prévue pour le navigateur.
5. **Créer ton compte admin** :
   - Dans Supabase : **Authentication > Users > Add user > Create new user**.
   - Entre ton email et ton mot de passe.
   - Connecte-toi ensuite sur `admin.html` pour voir les graphiques, lire les suggestions et exporter les réponses en `.csv`.

---

## 8. Ajouter une nouvelle question au sondage (avancé)

Si tu veux ajouter un nouveau champ (ex. `city` pour la ville) :
1. **Base de données** : ajoute la colonne dans Supabase (SQL Editor) :
   ```sql
   ALTER TABLE public.survey_responses ADD COLUMN city TEXT;
   ```
2. **Formulaire HTML (`index.html`)** : ajoute un `<div class="form-group">` avec un `<input id="city" name="city" />` dans `#surveyForm`.
3. **Envoi JS (`js/survey.js`)** : récupère `const city = form.city.value.trim() || null;` et ajoute `city` dans l'objet envoyé à `.insert([{ ... }])`.
4. **Tableau de bord (`admin.html` + `js/admin.js`)** : ajoute une carte graphique si tu veux afficher les stats par ville, et ajoute `"Ville"` dans l'export CSV.

---

## 9. Tester les modifications en local

Pour tester le site sur ton ordinateur avant de le mettre en ligne (ex. sur Vercel, Netlify ou GitHub Pages) :
- Ouvre un terminal dans le dossier du projet et lance un petit serveur local :
  ```bash
  npx serve .
  ```
  ou avec Python :
  ```bash
  python -m http.server 8080
  ```
- Ouvre ensuite `http://localhost:8080` dans ton navigateur.
