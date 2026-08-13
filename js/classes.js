/* LES SIX ROYAUMES — classes jouables
   Six caractéristiques, inspirées des conventions MMORPG (Dofus, WoW, LoL) :

     force        dégâts physiques infligés
     vitalite     points de vie maximum
     defense      dégâts physiques absorbés à chaque coup reçu
     agilite      esquive, et probabilité de riposte
     chance       probabilité de coup critique, et son ampleur
     vitesse      ordre de passage, et tour supplémentaire à 4x l'adversaire
     intelligence puissance de tous les sorts, et percée d'armure
     sagesse      force et durée des renforcements, et résistance aux critiques

   Chaque classe a un profil marqué : aucune n'est bonne partout, et chacune a
   une faiblesse assumée — c'est ce qui rend le choix intéressant.

   Les valeurs de niveau 1 sont tirées autour d'une base, dans une fourchette
   propre à chaque stat (`spread`). Deux tanks ne sont donc jamais identiques,
   mais un tank reste toujours un tank.

   Chaque héros porte aussi une `histoire` et des `notes`. L'histoire dit d'où
   il vient — on ne choisit pas un tas de chiffres, on choisit quelqu'un. Les
   notes, elles, résument en un coup d'œil ce que les chiffres ne disent pas :

     jouabilite   à quel point la classe pardonne les erreurs
     maniabilite  la souplesse : sait-elle changer de plan en cours de combat ?
     difficulte   ce qu'elle exige du joueur — 5 = à réserver aux habitués
     attaque      la pression qu'elle met à l'adversaire
     defense      ce qu'elle encaisse avant de tomber
     sorts        ce que son grimoire apporte au-delà des coups

   Ces notes vont de 1 à 5 et sont un jugement de conception, pas un calcul :
   elles doivent rester cohérentes avec les taux de victoire mesurés par
   `test-equilibrage.js`. Si les deux se contredisent, c'est la note qui ment. */

const CLASSES = {
  rigel: {
    nom: "Rigel",
    role: "Chevalier",
    element: "herbe",
    titre: "Garde d'Aubefer",
    personnages: ["Roderic d'Aubefer", "Enguerrand le Loyal", "Alaric Vaillefer", "Bertrand du Rempart"],
    couleur: "#e2c275",
    resume: "Solide sur tous les terrains. Il frappe bien, encaisse bien, et ne se fait jamais surprendre.",
    faiblesse: "Le choix sûr : il gagne par la régularité plutôt que par un coup d'éclat.",
    histoire: "Rigel n'a jamais été choisi pour quoi que ce soit. Il était le troisième fils d'un forgeron d'Aubefer, celui qu'on garde à l'atelier pendant que les aînés partent. Quand les Loumilues ont franchi le mur, il tenait encore un marteau ; à l'aube, il tenait une épée qui ne lui appartenait pas, et le mur tenait toujours. Personne n'a écrit de chanson là-dessus. On lui a donné une garde, un serment à réciter, et l'habitude de passer en premier sans qu'on le lui demande. Il n'a ni le talent du tireur ni la colère du colosse — il a la régularité, celle qui use les créatures les plus patientes. Ceux qui reviennent des terres du Nord disent la même chose de lui : il était encore debout à la fin.",
    notes: { jouabilite: 5, maniabilite: 5, difficulte: 1, attaque: 3, defense: 4, sorts: 3 },
    base: { force: 12, vitalite: 55, defense: 9, agilite: 7, chance: 6, vitesse: 8, intelligence: 7, sagesse: 8 },
    spread: { force: 3, vitalite: 8, defense: 2, agilite: 2, chance: 2, vitesse: 2, intelligence: 2, sagesse: 2 },
    parNiveau: { vitalite: 9, force: 2, defense: 2, agilite: 1, sagesse: 1 }
  },

  amaron: {
    nom: "Amaron",
    role: "Tank",
    element: "terre",
    titre: "Colosse des Brumes",
    personnages: ["Gorm Poing-de-Pierre", "Ulrik Brise-Vague", "Thordan l'Inébranlable", "Bhavi Mur-du-Nord"],
    couleur: "#7fb3d5",
    resume: "Increvable. Il sort debout des combats qui mettent les autres à terre, et frappe avec le poids de son armure.",
    faiblesse: "Il prend son temps : ses combats sont les plus longs du jeu — mais il les finit.",
    histoire: "On raconte qu'Amaron a passé un hiver entier debout dans une brèche, et que c'est la brèche qui a cédé. La vérité est plus simple et moins glorieuse : il était de garde, il n'y avait personne pour le relever, et il n'est pas parti. Les Brumes ne rendent pas ceux qu'elles prennent, alors les siens ont cessé de l'attendre longtemps avant qu'il ne redescende. Il parle peu, marche lentement, et met deux fois plus de temps que les autres à finir un combat — mais il le finit. Son armure porte les marques de tout ce qui a essayé de la traverser ; il ne les fait pas réparer, il dit qu'elles se souviennent à sa place. Ceux qui l'accompagnent apprennent vite que la patience est une arme.",
    notes: { jouabilite: 5, maniabilite: 2, difficulte: 1, attaque: 3, defense: 5, sorts: 2 },
    base: { force: 9, vitalite: 78, defense: 15, agilite: 4, chance: 4, vitesse: 5, intelligence: 4, sagesse: 11 },
    spread: { force: 2, vitalite: 10, defense: 3, agilite: 1, chance: 1, vitesse: 1, intelligence: 1, sagesse: 3 },
    parNiveau: { vitalite: 14, defense: 3, force: 1, sagesse: 1 }
  },

  saka: {
    nom: "Saka",
    role: "Tireur",
    element: "vent",
    titre: "Œil des Cimes",
    personnages: ["Sylve Corde-d'Argent", "Kaelen Vise-Juste", "Ysoline Trait-Rapide", "Rhun l'Affût"],
    couleur: "#8fd694",
    resume: "Il tire le premier, et il tire juste. Les coups critiques pleuvent dès qu'il a le temps de viser.",
    faiblesse: "Il joue à distance : mieux vaut conclure avant que l'adversaire ne le rejoigne.",
    histoire: "Aux Cimes, on apprend à tirer avant d'apprendre à écrire. Saka tirait déjà quand les autres enfants portaient encore les flèches, et à douze ans il touchait ce qu'il ne voyait pas — au son, au vent, à l'habitude. Les chasseurs de son village l'ont détesté pour ça, puis ils l'ont suivi. Il a quitté les hauteurs le jour où une créature est descendue jusqu'aux maisons et qu'aucune flèche n'a suffi : il a compris ce jour-là qu'un tir parfait ne remplace pas une seconde de trop. Depuis, il conclut vite. Il vise le défaut, il ne le rate pas, et il n'attend jamais qu'on le rejoigne — parce que s'il faut encaisser, il a déjà perdu.",
    notes: { jouabilite: 3, maniabilite: 4, difficulte: 3, attaque: 5, defense: 2, sorts: 3 },
    base: { force: 13, vitalite: 42, defense: 5, agilite: 11, chance: 11, vitesse: 12, intelligence: 6, sagesse: 5 },
    spread: { force: 3, vitalite: 6, defense: 1, agilite: 3, chance: 3, vitesse: 3, intelligence: 2, sagesse: 1 },
    parNiveau: { vitalite: 6, force: 2, agilite: 2, chance: 2, vitesse: 2 }
  },

  abdi: {
    nom: "Abdi",
    role: "Mage",
    element: "feu",
    titre: "Voix du Vent Noir",
    personnages: ["Nahia du Vent Noir", "Orvin Chante-Foudre", "Selma Cendre-Vive", "Ilyas Trame-d'Étoiles"],
    couleur: "#b39ddb",
    resume: "Les dégâts les plus élevés du jeu. Aucune armure ne l'arrête vraiment : il frappe à travers.",
    faiblesse: "Une puissance qui se paie : il compte sur ses sorts, pas sur son endurance.",
    histoire: "Abdi a appris à lire dans une langue que plus personne ne parle, sur des pages qu'on lui avait interdit d'ouvrir. Le Vent Noir n'enseigne pas : il propose, et ceux qui acceptent ne redeviennent jamais tout à fait ce qu'ils étaient. Ses maîtres l'ont chassé avant la fin de sa formation — pas pour ce qu'il avait fait, pour ce qu'il était visiblement en train de devenir. Il ne leur en veut pas. Il sait mieux que quiconque ce que sa puissance coûte : aucune armure ne l'arrête, et rien ne l'arrête non plus. Un coup de trop et il tombe comme n'importe qui. Alors il compte ses tours, choisit son moment, et frappe une fois — assez fort pour qu'il n'y ait pas de deuxième fois.",
    notes: { jouabilite: 2, maniabilite: 3, difficulte: 5, attaque: 5, defense: 1, sorts: 5 },
    base: { force: 16, vitalite: 48, defense: 5, agilite: 6, chance: 9, vitesse: 6, intelligence: 16, sagesse: 12 },
    spread: { force: 4, vitalite: 5, defense: 1, agilite: 2, chance: 3, vitesse: 2, intelligence: 4, sagesse: 3 },
    parNiveau: { vitalite: 7, intelligence: 3, sagesse: 2, force: 2, chance: 1 },
    // les dégâts magiques traversent une partie de l'armure adverse
    perceArmure: .5
  },

  flask: {
    nom: "Flask",
    role: "Assassin",
    element: "electrique",
    titre: "Ombre de Tanger",
    personnages: ["Zayd l'Ombre", "Nour Lame-Silencieuse", "Idris Pas-de-Chat", "Layla Deux-Fois"],
    couleur: "#ef9a9a",
    resume: "Insaisissable. Il esquive, riposte, et va assez vite pour jouer deux fois dans le même tour.",
    faiblesse: "Il évite les coups plutôt que de les encaisser : à lui de ne pas se laisser toucher.",
    histoire: "Personne ne sait d'où vient Flask, et ceux qui ont cherché à le savoir ont arrêté de chercher. À Tanger, on parle d'un enfant des toits qui volait pour manger et qui a continué longtemps après avoir eu de quoi. Il n'a pas de serment, pas de garde, pas de village à défendre : il a des dettes, et une façon très personnelle de les régler. Il ne se bat jamais de face — il n'en a ni le corps ni le goût. Il tourne, il attend, il laisse le coup passer à un souffle de lui, et il répond avant que l'autre ait fini son geste. Deux fois, souvent, dans le même tour. Ceux qui le prennent pour un lâche ne s'en aperçoivent qu'au moment où il est déjà derrière eux.",
    notes: { jouabilite: 2, maniabilite: 5, difficulte: 4, attaque: 4, defense: 1, sorts: 4 },
    base: { force: 13, vitalite: 38, defense: 4, agilite: 12, chance: 11, vitesse: 13, intelligence: 8, sagesse: 4 },
    spread: { force: 3, vitalite: 5, defense: 1, agilite: 3, chance: 3, vitesse: 3, intelligence: 2, sagesse: 1 },
    parNiveau: { vitalite: 5, agilite: 3, force: 2, vitesse: 2, chance: 2 },
    // un critique d'assassin frappe plus fort que celui des autres classes
    multiCritique: 2.0
  }
};

/* Tirage borné : la moyenne reste la base, mais deux personnages de la même
   classe diffèrent sensiblement. On ne descend jamais sous 1. */
function tirer(base, spread) {
  const ecart = Math.round((Math.random() * 2 - 1) * spread);
  return Math.max(1, base + ecart);
}

function creerPersonnage(cle, nom) {
  const c = CLASSES[cle];
  if (!c) throw new Error("classe inconnue : " + cle);

  const stats = {};
  Object.keys(c.base).forEach((s) => { stats[s] = tirer(c.base[s], c.spread[s]); });

  return {
    classe: cle,
    element: c.element,          // son élément ne change jamais : c'est sa nature
    nom: nom || c.nom,
    surnom: c.personnages[Math.floor(Math.random() * c.personnages.length)],
    niveau: 1,
    xp: 0,
    xpRequis: 100,
    points: 0,          // points de caractéristique à répartir
    stats,
    sorts: SORTS[cle],          // les quatre attaques de la classe
    pv: stats.vitalite,
    victoires: 0,
    asablokVaincu: false,
    sac: {},                     // butin : { "Poil de rat": {emoji, n}, ... }
    vaincus: {}                  // créatures déjà battues, pour la progression
  };
}

/* XP nécessaire pour le niveau suivant.

   La courbe était géométrique (×1.35 par niveau) : parfaite pour une vingtaine
   de niveaux, absurde au-delà — il aurait fallu 10¹⁵ points d'expérience pour
   atteindre le centième, soit plus de combats qu'il n'y a de secondes dans une
   vie. Depuis que le grimoire va jusqu'au niveau 100, la progression suit une
   puissance : elle monte franchement sans jamais devenir un mur.

   Ordre de grandeur mesuré : environ 900 combats pour aller de 1 à 100, avec
   des adversaires adaptés. C'est long — c'est un jeu de rôle — mais c'est un
   chemin, pas une asymptote. */
const NIVEAU_MAX = 100;
const xpPourNiveau = (n) => Math.round(60 * Math.pow(n, 1.30));
