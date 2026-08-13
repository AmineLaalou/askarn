/* ASKARN — génération des icônes de l'application

   Les magasins (App Store, Play) et les navigateurs veulent des PNG carrés à
   plusieurs tailles. Plutôt que d'ajouter une dépendance graphique pour
   fabriquer cinq images, on les dessine ici à la main : un encodeur PNG tient
   en trente lignes avec le `zlib` de Node, et le motif — l'œil du dragon sur
   fond sombre, le même que la cinématique d'entrée — se décrit en quelques
   fonctions de distance.

   Le jeu n'a toujours aucune dépendance. À lancer après toute retouche de
   l'identité visuelle :

       node outils/icones.js
*/

"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const SORTIE = path.join(__dirname, "..", "icones");
const TAILLES = [
  { n: 180, nom: "apple-touch-icon.png" },   // iOS
  { n: 192, nom: "icone-192.png" },          // Android / PWA
  { n: 512, nom: "icone-512.png" },          // PWA, splash
  { n: 1024, nom: "icone-1024.png" }         // soumission App Store
];

/* ---------- Encodeur PNG minimal (RGBA, sans entrelacement) ---------- */
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = (crc ^ buf[i]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = c ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function morceau(type, donnees) {
  const t = Buffer.from(type, "ascii");
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const corps = Buffer.concat([t, donnees]);
  const somme = Buffer.alloc(4);
  somme.writeUInt32BE(crc32(corps));
  return Buffer.concat([longueur, corps, somme]);
}

function png(largeur, hauteur, pixels) {
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(largeur, 0);
  entete.writeUInt32BE(hauteur, 4);
  entete[8] = 8;      // 8 bits par canal
  entete[9] = 6;      // RGBA
  // Chaque ligne est préfixée par son octet de filtre (0 = aucun).
  const brut = Buffer.alloc((largeur * 4 + 1) * hauteur);
  for (let y = 0; y < hauteur; y++) {
    brut[y * (largeur * 4 + 1)] = 0;
    pixels.copy(brut, y * (largeur * 4 + 1) + 1, y * largeur * 4, (y + 1) * largeur * 4);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    morceau("IHDR", entete),
    morceau("IDAT", zlib.deflateSync(brut, { level: 9 })),
    morceau("IEND", Buffer.alloc(0))
  ]);
}

/* ---------- Le dessin ----------
   L'œil d'Asablok : fond de nuit, iris chaud, pupille en fente verticale.
   Tout est décrit en coordonnées relatives (0..1) pour que la même fonction
   serve du 180 au 1024 sans retouche. */

const melange = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const lisse = (bord, largeur, d) => 1 - Math.max(0, Math.min(1, (d - bord) / largeur));

// Un dégradé à points d'arrêt, comme en CSS : indispensable pour que l'iris
// ne se lise pas comme trois anneaux plats.
function palier(arrets, t) {
  for (let i = 1; i < arrets.length; i++) {
    if (t <= arrets[i][0] || i === arrets.length - 1) {
      const [p0, c0] = arrets[i - 1], [p1, c1] = arrets[i];
      const k = p1 === p0 ? 0 : Math.max(0, Math.min(1, (t - p0) / (p1 - p0)));
      return [melange(c0[0], c1[0], k), melange(c0[1], c1[1], k), melange(c0[2], c1[2], k)];
    }
  }
  return arrets[0][1];
}

function couleurPixel(u, v) {
  const x = (u - .5) * 2, y = (v - .5) * 2;      // -1 .. 1

  // Fond : nuit bleutée, plus claire derrière l'œil.
  const halo = Math.max(0, 1 - Math.hypot(x, y * 1.4) / 1.15);
  let [R, G, B] = palier([[0, [8, 10, 20]], [.55, [18, 24, 44]], [1, [38, 30, 46]]], halo);

  /* L'amande : une hauteur qui dépend de x. On la garde pour clipper la
     pupille — une fente qui déborde de l'œil ressemble à une barre. */
  const demiHauteur = .46 * Math.pow(Math.max(0, 1 - (x / .86) * (x / .86)), .62);
  const dansOeil = demiHauteur > 0 ? 1 - Math.abs(y) / demiHauteur : -1;

  if (dansOeil > -1) {
    const tOeil = lisse(0, .05, -dansOeil);      // bord adouci
    if (tOeil > 0) {
      // Iris : blanc chaud au centre, orange, brun aux bords.
      const dIris = Math.hypot(x / .78, y / .44);
      const ir = palier([
        [0, [255, 244, 214]], [.28, [255, 205, 138]],
        [.55, [255, 154, 92]], [.82, [176, 74, 26]], [1, [104, 38, 12]]
      ], Math.min(1, dIris));
      R = melange(R, ir[0], tOeil); G = melange(G, ir[1], tOeil); B = melange(B, ir[2], tOeil);

      /* Pupille : une fente qui s'affine vers les pointes. Un rectangle noir
         se lit comme une barre posée sur l'œil ; une lentille se lit comme un
         regard de dragon. */
      const hFente = demiHauteur * .90;
      const lFente = .125 * Math.sqrt(Math.max(0, 1 - (y / hFente) * (y / hFente)));
      const fente = lFente > 0 ? 1 - Math.abs(x) / lFente : -1;
      const tp = lisse(0, .09, -fente) * tOeil;
      R = melange(R, 16, tp); G = melange(G, 9, tp); B = melange(B, 7, tp);

      // Reflet en haut à gauche : ce qui fait qu'un œil est vivant.
      const dRef = Math.hypot((x + .30) / .26, (y + .17) / .13);
      const tr = lisse(.35, .75, dRef) * .85 * tOeil;
      R = melange(R, 255, tr); G = melange(G, 248, tr); B = melange(B, 230, tr);
    }
  }

  // Liseré doré arrondi : détache l'icône sur un fond clair comme sur un sombre.
  const rc = .28;                                 // rayon des coins
  const dx = Math.max(0, Math.abs(x) - (1 - rc)), dy = Math.max(0, Math.abs(y) - (1 - rc));
  const bord = Math.max(Math.abs(x), Math.abs(y)) <= 1 - rc
    ? Math.max(Math.abs(x), Math.abs(y)) : (1 - rc) + Math.hypot(dx, dy);
  const tb = Math.max(0, Math.min(1, (bord - .90) / .035)) * Math.max(0, Math.min(1, (.99 - bord) / .02 + 1));
  R = melange(R, 240, tb * .95); G = melange(G, 196, tb * .95); B = melange(B, 106, tb * .95);
  // Hors du carré arrondi : on retombe sur la nuit, pour des coins nets.
  const dehors = Math.max(0, Math.min(1, (bord - .995) / .012));
  R = melange(R, 8, dehors); G = melange(G, 10, dehors); B = melange(B, 20, dehors);

  return [Math.round(R), Math.round(G), Math.round(B)];
}

function dessiner(n) {
  const pixels = Buffer.alloc(n * n * 4);
  const SS = 3;                                  // sur-échantillonnage : bords propres, sans dépendance graphique
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const c = couleurPixel((x + (sx + .5) / SS) / n, (y + (sy + .5) / SS) / n);
          r += c[0]; g += c[1]; b += c[2];
        }
      }
      const i = (y * n + x) * 4, k = SS * SS;
      pixels[i] = Math.round(r / k);
      pixels[i + 1] = Math.round(g / k);
      pixels[i + 2] = Math.round(b / k);
      pixels[i + 3] = 255;                       // opaque : les magasins refusent la transparence
    }
  }
  return png(n, n, pixels);
}

fs.mkdirSync(SORTIE, { recursive: true });
TAILLES.forEach(({ n, nom }) => {
  const fichier = path.join(SORTIE, nom);
  fs.writeFileSync(fichier, dessiner(n));
  console.log(`${nom.padEnd(22)} ${n}×${n}  ${(fs.statSync(fichier).size / 1024).toFixed(1)} ko`);
});
console.log("\nIcônes écrites dans " + SORTIE);
