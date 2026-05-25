# WeatherNow - Plateforme météo

WeatherNow est une application web front-end permettant de consulter la météo
actuelle d'une ville et de conserver des villes favorites. Elle utilise
[Open-Meteo](https://open-meteo.com/), une API gratuite qui ne demande pas de
clé.

## Fonctionnalités

- Recherche de ville et récupération AJAX avec `fetch()`.
- Suggestions de villes pendant la saisie, sélectionnables à la souris ou au clavier.
- Affichage dynamique de la température, de l'humidité, du vent, du ressenti
  et de la description météo.
- Thème adapté automatiquement au soleil, aux nuages, à la pluie ou à la nuit.
- Favoris persistants avec `localStorage`.
- Dernière recherche disponible pendant la session avec `sessionStorage`.
- Interface responsive adaptée aux écrans mobiles.

## Structure

```text
WeatherNow/
|-- index.html
|-- css/
|   `-- style.css
|-- js/
|   |-- api.js
|   |-- storage.js
|   |-- weather.js
|   `-- app.js
`-- README.md
```

## Lancer le projet

Ouvrez `index.html` dans un navigateur, ou servez le dossier avec un serveur
local :

```bash
npx serve WeatherNow
```

Accédez ensuite à l'adresse indiquée par le serveur et recherchez une ville,
par exemple `Tunis`.

## Compétences JavaScript démontrées

| Compétence | Mise en oeuvre |
| --- | --- |
| DOM | Création et mise à jour de la carte météo et de la liste des favoris |
| AJAX | Appels `fetch()` vers les API de géocodage et de prévisions Open-Meteo |
| CSS dynamique | Application d'un thème selon la météo et le jour/la nuit |
| `localStorage` | Sauvegarde durable des villes favorites |
| `sessionStorage` | Mémorisation de la dernière ville recherchée dans l'onglet |

## API utilisées

- Géocodage : `https://geocoding-api.open-meteo.com/v1/search`
- Conditions actuelles : `https://api.open-meteo.com/v1/forecast`

Le service doit être accessible depuis Internet au moment de la recherche.
