# Maracan’a ’27 · site alpha

Node.js 22.19 ou ultérieur (node:sqlite). Depuis `site/` : `npm ci`, puis `npm run dev -- --host 127.0.0.1 --port 5189`. Sous Windows, `Lancer-Maracana.cmd` fait la même chose.

## Mise en ligne

1. Copier `.env.example` vers `.env.local` et remplir ce qui est connu. Tout ce qui est vide reste masqué.
2. `npm run build`, puis `npm start` : `server.mjs` sert `dist` et les deux formulaires. Réglages : `PORT` (8080), `HOST` (127.0.0.1), `MARACANA_DB` (base), `MARACANA_PROXY=1` derrière un proxy de confiance (limite d’envois par visiteur).
3. Prévoir HTTPS, un disque persistant privé et des sauvegardes de la base. Ne jamais servir la base avec les fichiers publics.

Un hébergement de fichiers seuls marche aussi : sans `/api/etat`, les formulaires disparaissent.

### Vercel

Importer le dépôt : `vercel.json` contient tous les réglages. Les variables du tableau se remplissent dans *Settings → Environment Variables*, puis il faut relancer un déploiement. Les formulaires enregistrent dans une base Turso (`api/`, `depot.mjs`) : remplir `TURSO_DATABASE_URL` et `TURSO_AUTH_TOKEN`, sans préfixe `VITE_` pour qu’ils restent secrets. Les tables `maracana_candidatures` et `maracana_retours` sont créées au premier envoi. Sans ces variables, les formulaires restent masqués. Sans `VITE_SITE_URL`, l’adresse de production de Vercel sert à l’image de partage.

| Variable | Effet |
| --- | --- |
| `VITE_ITCH_URL`, `VITE_LITE_URL`, `VITE_APK_URL` | « Jouer » ouvre la version adaptée à l’appareil. Sans lien, le bouton mène à la carte de joueur. |
| `VITE_SITE_URL` | Adresse complète du site, nécessaire à l’image de partage (WhatsApp, TikTok). |
| `VITE_CONTACT`, `VITE_CONSERVATION_MOIS` | Contact et durée de conservation. Les deux sont nécessaires pour afficher la page de confidentialité et les candidatures. |
| `VITE_TELEGRAM_URL`, `VITE_TIKTOK_URL`… | Réseaux ouverts. |

Les actualités se remplissent dans `infos.js` (`actualites`), vraies nouvelles datées seulement.

## Version Lite

« Navigateur » ouvre `/lite/index.html` (`lite.html`). Les fichiers du jeu (80 Mo) ne sont pas dans cette branche : `npm run build` les télécharge depuis la branche `lite` du dépôt public et vérifie leur empreinte (`lite.json`). Nouvelle version, depuis `site/` :

1. Exporter « Web Lite » avec Godot, puis `node lite.mjs preparer`.
2. Pousser `public/lite/v-…` sur la branche `lite`, seule, sans historique.
3. Commiter `lite.json` et pousser le site.

Trafic : 80 Mo par premier lancement, donc environ 1 200 joueurs par mois pour 100 Go.

## Réception

Base par défaut : `~/.maracana27/community.sqlite`, dates en UTC.

```sql
SELECT id, created_at, statut, pseudo, nationalite, club, poste, ovr FROM candidatures ORDER BY created_at DESC;
SELECT id, created_at, statut, categorie, message FROM retours ORDER BY created_at DESC;
```

Le serveur recalcule la note et les statistiques (`identite.js`) et ne reçoit aucune image : `carte_png` est vide. Serveur de développement lancé, `node carte.mjs dossier` redessine les cartes. L’âge n’est plus demandé. La suppression après la durée annoncée est manuelle :

```sql
DELETE FROM candidatures WHERE created_at < datetime('now', '-12 months');
```

## Maintenance

- `python catalog.py` : catalogue, écussons WebP de 256 px, terrains WebP de 960 px, drapeaux et devises traduites, depuis les données Godot. Un club sans écusson reçoit un écusson de secours (`couleurs.js`).
- `python polices.py` : polices WOFF2 réduites au latin (fonttools et brotli).
- `python geo.py` : carte de Babi (`babi.json`) depuis les données OpenStreetMap du projet `Abidjan_OpenWorld`. Port-Bouët, la côte et les ponts sont tracés à la main.
- `python clips.py` : vidéos, depuis `build/trailer/quartiers01/master.avi`.
- `npm test` : API Vercel sur une fausse base Turso, puis formulaires, carte et serveur, sur une base temporaire.
- `node mesure.mjs [passages] adresse [autre adresse]` : fluidité sur un téléphone lent simulé, en médianes. Deux adresses pour comparer deux versions.
- `node check.mjs [adresse] [dossier]` : navigation en français et en anglais à 375, 768 et 1440 px, sur un serveur déjà lancé.

Les tests utilisent Edge et playwright-core. Crédits obligatoires dans le pied de page : OpenStreetMap (ODbL), game-icons.net (CC BY 3.0).
