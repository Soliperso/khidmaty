# Khidmaty — خدمتي

Plateforme algérienne de mise en relation entre particuliers et professionnels (style Angie's List). Français par défaut, arabe (RTL) en option.

## Démarrage

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173

## Version déjà compilée

Le dossier `dist/` contient une version prête : double-cliquez `dist/index.html` pour voir le site sans rien installer.

## Stack

Vite + React 18 — sans dépendances UI externes. CSS custom (design system dans `src/index.css`).

## Structure

```
src/
  i18n.js          Dictionnaires FR/AR + contexte de langue
  data.js          Catégories, wilayas, professionnels (données de démo)
  App.jsx          État global (langue, modales, filtres)
  components/      Header, Hero, Categories, HowItWorks, Providers,
                   CtaPro, Testimonials, Footer, QuoteModal, ProfileModal, Toast
```

## Fonctionnalités

Recherche par service et wilaya, annuaire filtrable de professionnels avec profils et avis, demande de devis en 3 étapes (validation du téléphone au format algérien), bascule FR/العربية avec inversion RTL complète, design responsive.

## Prochaines étapes suggérées

Brancher un backend (Supabase : auth, table `requests`, table `providers`), ajouter l'espace Pro, le chat client-pro, et la page de détail par catégorie.
