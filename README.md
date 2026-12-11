# Portfolio BTS SIO SISR — Killian

Site statique en HTML/CSS, hébergé avec GitHub Pages.

## Structure

```
index.html            Accueil (présentation, compétences, CV)
parcours.html         Formation, alternance, certifications
realisations.html     Liste des réalisations (avec filtres)
realisations/*.html   Une fiche par réalisation
veille.html           Veille technologique
contact.html          Contact
css/style.css         Mise en forme (couleurs dans :root, en haut du fichier)
js/main.js            Menu mobile + filtres
assets/img/           Captures d'écran et schémas
assets/docs/          PDF : CV, tableau de synthèse E5, comptes rendus, procédures
```

## Mise en ligne sur GitHub Pages

1. Crée un dépôt public nommé **`ton-pseudo.github.io`** sur GitHub.
2. Envoie les fichiers :
   ```bash
   git init
   git add .
   git commit -m "Premier commit du portfolio"
   git branch -M main
   git remote add origin https://github.com/ton-pseudo/ton-pseudo.github.io.git
   git push -u origin main
   ```
   (ou glisse-dépose les fichiers dans « Add file → Upload files » sur github.com)
3. Dans le dépôt : **Settings → Pages → Source : Deploy from a branch → `main` / `(root)`**.
4. Au bout d'une à deux minutes, le site est en ligne : `https://ton-pseudo.github.io`.

## À compléter

- Tous les textes entre **[CROCHETS]** et les encadrés jaunes « À compléter » (pense à supprimer les encadrés ensuite).
- Remplacer les blocs gris « Capture » par tes images :
  ```html
  <img src="../assets/img/pfsense-install.png" alt="Installation de pfSense">
  ```
- Déposer dans `assets/docs/` : `CV.pdf`, `tableau-synthese-E5.pdf` et les comptes rendus (les noms de fichiers sont déjà dans les liens).
- Ajouter tes missions en entreprise : copie `realisations/mission-entreprise-1.html` et ajoute une carte dans `realisations.html`.

## Points de vigilance

- Le portfolio doit correspondre **exactement** au tableau de synthèse E5 (mêmes réalisations, mêmes intitulés).
- **Floute** les adresses IP publiques, mots de passe, noms de domaine et données internes de l'entreprise sur les captures.
- Vérifie que tous les liens fonctionnent avant de rendre l'URL.
