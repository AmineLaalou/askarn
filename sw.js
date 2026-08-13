/* ASKARN — service worker

   Le jeu tient dans une poignée de fichiers et n'a aucune dépendance réseau
   pour être jouable. On les met donc en cache à l'installation : une fois la
   page ouverte une seule fois, l'application se lance dans le métro.

   Stratégie volontairement simple, en deux règles :

   - Les fichiers du jeu : le cache d'abord. C'est instantané, et une version
     figée vaut mieux qu'un écran blanc. La mise à jour se fait au déploiement
     suivant, en changeant `VERSION`.
   - Tout ce qui touche `/api/` (comptes, sauvegarde cloud, classement) : le
     réseau, jamais le cache. Mettre en cache une sauvegarde serait le meilleur
     moyen de restaurer la partie d'hier par-dessus celle d'aujourd'hui.

   Le CDN de Three.js n'est pas mis en cache : il est déjà optionnel, et le jeu
   retombe sur ses silhouettes SVG quand il manque. */

const VERSION = "askarn-v15";

const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css?v=15",
  "./js/compte.js?v=15",
  "./js/elements.js?v=15",
  "./js/objets.js?v=15",
  "./js/sorts.js?v=15",
  "./js/classes.js?v=15",
  "./js/combat.js?v=15",
  "./js/geographie.js?v=15",
  "./js/monde.js?v=15",
  "./js/avatars.js?v=15",
  "./js/decors.js?v=15",
  "./js/effets.js?v=15",
  "./js/perso3d.js?v=15",
  "./js/cinema.js?v=15",
  "./js/jeu.js?v=15",
  "./icones/icone-192.png",
  "./icones/icone-512.png",
  "./icones/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      // `reload` : on ne veut pas peupler le cache avec le cache du navigateur.
      .then((c) => c.addAll(FICHIERS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Une nouvelle version efface les anciennes : deux caches concurrents
// donneraient un jeu à moitié à jour, pire qu'un jeu périmé.
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;

  // Comptes et sauvegardes : toujours le réseau, jamais une réponse d'hier.
  if (url.pathname.startsWith("/api/")) {
    e.respondWith(fetch(e.request).catch(() => new Response("{}", {
      status: 503, headers: { "Content-Type": "application/json" }
    })));
    return;
  }

  if (url.origin !== location.origin) return;    // le CDN reste au réseau

  e.respondWith(
    caches.match(e.request, { ignoreSearch: false }).then((r) => r || fetch(e.request).then((rep) => {
      // On garde au passage ce qu'on n'avait pas prévu (une icône, une police).
      const copie = rep.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copie)).catch(() => {});
      return rep;
    }).catch(() => caches.match("./index.html")))
  );
});
