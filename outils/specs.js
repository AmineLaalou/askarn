/* ASKARN — la feuille de spécifications

   Un CSV où chaque ligne est une DÉCISION de conception, pas une donnée. Les
   données (les 120 sorts, les 24 objets, les 23 créatures) sont déjà dans
   GRIMOIRE.md et dans le code ; ce qui manquait, c'est l'endroit où l'on écrit
   ce que le jeu DOIT être.

   La colonne `valeur_actuelle` est lue dans le code à chaque génération : elle
   ne peut pas mentir. La colonne `valeur_voulue` est vide — c'est celle du
   concepteur. Quand les deux diffèrent, il y a du travail à faire.

       node outils/specs.js

   Séparateur « ; » et BOM UTF-8 : Excel en français ouvre le fichier
   directement, avec les accents, sans écran d'import. */

"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RACINE = path.join(__dirname, "..");
const ctx = { Math, console, JSON };
vm.createContext(ctx);
vm.runInContext(
  ["js/elements.js", "js/sorts.js", "js/classes.js", "js/objets.js", "js/combat.js", "js/geographie.js", "js/monde.js"]
    .map((f) => fs.readFileSync(path.join(RACINE, f), "utf8")).join("\n") +
  `;globalThis.__s = { CLASSES, ELEMENTS, SORTS, SORTS_APPRIS, OBJETS, EMPLACEMENTS, PALIERS,
       BESTIAIRE, REGIONS, ZONES_BUTIN, BOOST_GAIN, BOOST_DUREE, BOOST_MAX, AVANTAGE, DESAVANTAGE,
       SORTS_EN_COMBAT, NIVEAU_PAR_SORT, NIVEAU_MAX, EQUIPE_MAX, RATIO_COMPAGNON, Combat,
       xpPourNiveau, sortsDe };`, ctx);
const S = ctx.__s;

const boss = S.BESTIAIRE.filter((m) => m.boss);
const cumulXP = (() => { let t = 0; for (let n = 1; n < S.NIVEAU_MAX; n++) t += S.xpPourNiveau(n); return t; })();

/* Chaque ligne : où ça vit, ce que c'est, ce que ça vaut, et POURQUOI.
   La colonne « pourquoi » est la plus importante : une spec sans intention
   est une liste de chiffres que personne n'ose changer. */
const LIGNES = [
  ["Identité", "Genre", "jeu de rôle au tour par tour, solo", "Le joueur choisit un sort, le moteur avance d'un tour."],
  ["Identité", "Plateforme", "navigateur + application installable (PWA)", "Aucune dépendance : le jeu tourne au double-clic."],
  ["Identité", "Langue", "français", "Textes, code et commentaires."],
  ["Identité", "Sauvegarde", "localStorage, cloud optionnel", "Jouable sans compte : c'était la condition de départ."],

  ["Personnages", "Nombre de héros", S.CLASSES ? Object.keys(S.CLASSES).length : 0, "Cinq façons de jouer, aucune mauvaise."],
  ["Personnages", "Caractéristiques", "8", "Chacune doit changer quelque chose de visible en combat."],
  ["Personnages", "Tirage au niveau 1", "base ± spread par classe", "Deux personnages de la même classe diffèrent."],
  ["Personnages", "Points libres par niveau", "8", "La personnalisation se joue là."],
  ["Personnages", "Valeur d'un point de vitalité", "5", "Les autres caractéristiques valent 1."],

  ["Progression", "Niveau maximum", S.NIVEAU_MAX, "Le grimoire va jusque-là."],
  ["Progression", "Courbe d'XP", "60 × niveau^1.30", "Une puissance, pas une géométrique : sinon le niveau 100 est hors d'atteinte."],
  ["Progression", "XP totale 1 → 100", cumulXP.toLocaleString("fr-FR"), "Environ 900 combats avec des adversaires adaptés."],
  ["Progression", "Un sort tous les N niveaux", S.NIVEAU_PAR_SORT, "Monter de niveau ne doit pas être que des chiffres qui grossissent."],
  ["Progression", "Sorts connus au maximum", 4 + (S.SORTS_APPRIS.rigel || []).length, "4 au départ + 20 appris."],
  ["Progression", "Sorts emportés au combat", S.SORTS_EN_COMBAT, "On ne choisit plus rien quand on a tout."],

  ["Éléments", "Nombre d'éléments", Object.keys(S.ELEMENTS).length, "Cycle fermé : chacun a une proie et un prédateur."],
  ["Éléments", "Cycle", "feu → herbe → terre → électrique → vent → feu", "Une seule relation à retenir, lisible dans les deux sens."],
  ["Éléments", "Multiplicateur avantage", S.AVANTAGE, "L'élément module le coup, il ne le décide pas."],
  ["Éléments", "Multiplicateur désavantage", S.DESAVANTAGE, "Un mauvais appariement se rattrape en jouant mieux."],
  ["Éléments", "Type d'une attaque", "déduit de la caractéristique qui porte le coup", "Défense/force → terre, agilité/vitesse → vent, chance → électrique, intelligence → feu, sagesse → herbe."],

  ["Combat", "Renforcement : gain", Math.round(S.BOOST_GAIN * 100) + " %", "Toujours appliqué à la valeur de base : jamais de spirale."],
  ["Combat", "Renforcement : durée", S.BOOST_DUREE + " tours", "Modulée par la sagesse."],
  ["Combat", "Renforcement : cumul maximum", S.BOOST_MAX, "Au-delà, on rafraîchit la durée."],
  ["Combat", "Seuil pour rejouer", "vitesse ≥ " + S.Combat.SEUIL_REJOUE + "× celle de l'adversaire", "Garanti, pas un jet de dés."],
  ["Combat", "Esquive", "plafonnée à 38 %", "Sinon l'agilité rendrait invincible."],
  ["Combat", "Critique", "plafonné à 55 %", "La sagesse de la cible en retire une part."],
  ["Combat", "Atténuation de l'armure", "courbe : de 5 à 15 change beaucoup, de 50 à 60 presque rien", "Empiler une seule caractéristique ne doit pas suffire."],
  ["Combat", "Recharges", "2 à 8 tours selon la puissance", "Un sort plus fort que les autres ne peut pas être le seul qu'on lance."],

  ["Équipe", "Combattants maximum", S.EQUIPE_MAX, "Le joueur plus deux compagnons."],
  ["Équipe", "Puissance d'un compagnon", Math.round(S.RATIO_COMPAGNON * 100) + " % du héros", "Une aide, pas un remplaçant."],
  ["Équipe", "Déblocage", "après la 3ᵉ région (Arène Enflammée)", "D'abord apprendre à se débrouiller seul."],
  ["Équipe", "Ciblage des boss", "le plus faible, 2 fois sur 3", "Un ciblage parfait effacerait le Mage au premier tour."],

  ["Monde", "Régions", S.REGIONS.length, "Franchies quand chacune de leurs créatures est tombée une fois."],
  ["Monde", "Terres de butin", S.ZONES_BUTIN.length, "Ouvertes ensemble, après les cinq régions."],
  ["Monde", "Créatures", S.BESTIAIRE.length, "Chacune met une faiblesse précise à l'épreuve."],
  ["Monde", "Boss", boss.length, "Rendez-vous fixes : ils ne grandissent pas avec le joueur."],
  ["Monde", "Équipe exigée par les boss", boss.map((b) => b.nom + " : " + b.equipeMin).join(" | "), "Pas une barrière artificielle : le solo est perdu d'avance."],
  ["Monde", "Mise à l'échelle des créatures", "+13 % par niveau du joueur", "Les boss en sont exclus."],

  ["Forge", "Emplacements d'équipement", S.EMPLACEMENTS.length, "Un objet par emplacement : le choix compte, pas l'accumulation."],
  ["Forge", "Recettes", S.OBJETS.length, "3 objets par emplacement, sur 3 paliers."],
  ["Forge", "Paliers", Object.values(S.PALIERS).map((p) => p.nom + " (niv. " + p.niveau + ")").join(" | "), "Calés sur la progression du monde."],
  ["Forge", "Puissance de l'équipement", "modeste, volontairement", "L'équilibrage des boss est mesuré SANS équipement."],

  ["Équilibrage", "Garde-fou", "node test-equilibrage.js", "400 combats par duel. À relancer après toute modification de valeurs."],
  ["Équilibrage", "Cible : boss en solo", "≤ 30 % de victoires", "Le solo doit être perdu d'avance."],
  ["Équilibrage", "Cible : boss en équipe", "environ 50 à 70 %", "Franchissable, sans être une formalité."],
  ["Équilibrage", "Écart connu", "le Mage est la classe la plus faible", "Chantier ouvert, non résolu."],
  ["Équilibrage", "Manque connu", "aucun adversaire calibré au-delà du niveau 28", "Le contenu de haut niveau reste à écrire."],

  ["Application", "Identifiant", "com.askarn.jeu", "Capacitor."],
  ["Application", "Orientation", "portrait", "Défini dans le manifeste."],
  ["Application", "Hors ligne", "oui, service worker", "Sauf /api/ : jamais mis en cache."],
  ["Application", "Cible tactile minimum", "44 px", "En dessous, on rate un bouton sur deux."],
  ["Application", "Magasins visés", "Play Store, puis App Store", "Android d'abord : 25 $ une fois, pas de Mac requis."]
];

const echapper = (v) => {
  const t = String(v);
  return /[";\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
};

const lignes = [["domaine", "parametre", "valeur_actuelle", "valeur_voulue", "pourquoi"]]
  .concat(LIGNES.map(([d, p, v, q]) => [d, p, v, "", q]))
  .map((l) => l.map(echapper).join(";"));

const cible = path.join(RACINE, "SPECS.csv");
fs.writeFileSync(cible, "﻿" + lignes.join("\r\n") + "\r\n", "utf8");
console.log(`SPECS.csv écrit — ${LIGNES.length} décisions, ${new Set(LIGNES.map((l) => l[0])).size} domaines.`);
console.log("La colonne « valeur_voulue » est vide : c'est la tienne.");
