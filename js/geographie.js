/* ASKARN — géographie des terres

   Cinq régions forment le chemin de progression, puis quatre zones de butin
   s'ouvrent une fois la dernière région franchie. Chaque lieu a une place sur
   la carte (coordonnées en % du plan) et une condition d'accès explicite :
   le joueur doit toujours savoir pourquoi une porte est fermée.

   Règle de conception : une région se « franchit » quand on a vaincu au moins
   une fois chacune de ses créatures. On progresse donc en explorant, pas en
   répétant le même monstre facile.

   Les coordonnées ne sont pas décoratives : sur la carte, un lieu s'affiche
   avec son paysage, en vignette de la taille d'une carte à jouer — pas comme
   un point. Les régions suivent donc la moitié basse du plan en zigzag (un pas
   de 20 % en x), les terres de butin la bande haute. Déplacer un lieu sans
   vérifier que sa vignette ne recouvre pas sa voisine rend la carte illisible. */

const REGIONS = [
  {
    cle: "jade",
    nom: "Forêt de Jade",
    emoji: "🌿",
    couleur: "#7fd48f",
    niveaux: "1 – 4",
    carte: { x: 9, y: 84 },
    ambiance: "Des fougères hautes comme un homme, une lumière verte, et le bruissement permanent de choses qui vous observent. On y fait ses premières armes.",
    creatures: ["rat", "bandit", "sylphe"],
    requiert: null
  },
  {
    cle: "rempart",
    nom: "Rempart des Loumilues",
    emoji: "🏰",
    couleur: "#7fb3d5",
    niveaux: "4 – 8",
    carte: { x: 29, y: 63 },
    ambiance: "Un mur de pierre sèche que personne n'a vu bâtir. Les loumilues y ont creusé leurs galeries, et les gardiens d'argile n'ont jamais reçu l'ordre de partir.",
    creatures: ["golem", "sentinelle", "loumilue"],
    requiert: "jade"
  },
  {
    cle: "arene",
    nom: "Arène Enflammée",
    emoji: "🔥",
    couleur: "#ff9a5c",
    niveaux: "8 – 12",
    carte: { x: 50, y: 84 },
    ambiance: "Un cirque taillé dans la roche noire, chauffé par en dessous. On y entre pour se mesurer aux autres ; on en ressort rarement comme on y est entré.",
    creatures: ["gladiateur", "salamandre", "spectre"],
    requiert: "rempart"
  },
  {
    cle: "sifreud",
    nom: "Village Saint Sifreud Nitch",
    emoji: "⛪",
    couleur: "#b39ddb",
    niveaux: "12 – 16",
    carte: { x: 71, y: 63 },
    ambiance: "Le clocher sonne encore, mais plus personne ne compte les heures. Les habitants sourient trop, et le prêcheur ne dort jamais.",
    creatures: ["villageois", "precheur", "guivre"],
    requiert: "arene"
  },
  {
    cle: "noobs",
    nom: "Ville des Noobs",
    emoji: "🏙️",
    couleur: "#f0c46a",
    niveaux: "16 – 20",
    ironie: "Les vétérans l'ont baptisée ainsi par mépris. Aucun d'eux n'en est revenu.",
    carte: { x: 91, y: 84 },
    ambiance: "Une cité d'apprentis suréquipés qui n'ont jamais appris à perdre. Ils frappent au hasard, tous en même temps, et ça suffit largement.",
    creatures: ["apprenti", "marchand", "champion"],
    requiert: "sifreud"
  }
];

/* Les quatre zones de butin : le vrai jeu commence ici. Chacune abrite un boss
   conçu pour être infranchissable seul — voir `equipeMin`. */
const ZONES_BUTIN = [
  {
    cle: "cuicuirasse",
    nom: "Cuicuirassé",
    emoji: "🛡️",
    couleur: "#9fb4ff",
    carte: { x: 9, y: 17 },
    ambiance: "Un champ de carapaces empilées depuis des siècles. Ce qui vit là s'est fait une armure de ses propres morts.",
    lecon: "L'armure y annule les coups bruts. Sans percée d'armure dans l'équipe, on tape dans le vide.",
    boss: "carapacon",
    creatures: ["ecailleux"]
  },
  {
    cle: "normand",
    nom: "Normand Chasseurs",
    emoji: "🏹",
    couleur: "#8fd694",
    carte: { x: 35, y: 14 },
    ambiance: "Des bois clairs où l'on est toujours le gibier de quelqu'un. Ils chassent en meute et ne laissent jamais le premier coup.",
    lecon: "Ils jouent avant vous et rejouent. Sans vitesse dans l'équipe, on subit deux tours pour un.",
    boss: "meutier",
    creatures: ["traqueur"]
  },
  {
    cle: "epseinubul",
    nom: "Île maléfique d'Epseinubul",
    emoji: "🌋",
    couleur: "#c58fff",
    carte: { x: 65, y: 14 },
    ambiance: "Une île qui n'apparaît sur aucune carte deux fois au même endroit. L'air y pèse, et les sorts y reviennent parfois vers celui qui les lance.",
    lecon: "La magie y frappe à travers les armures. Il faut de la sagesse pour encaisser, et de l'intelligence pour répondre.",
    boss: "epseinubul",
    creatures: ["ombrelune"]
  },
  {
    cle: "plaines",
    nom: "Plaines Irrécommensurables",
    emoji: "🐲",
    couleur: "#ff7a6e",
    carte: { x: 91, y: 17 },
    ambiance: "Un horizon sans fin, sans arbre, sans abri. On y voit venir Asablok des heures à l'avance, et cela ne sert à rien.",
    lecon: "Asablok n'a aucune faiblesse. Il faut une équipe complète, et de la patience.",
    boss: "asablok",
    creatures: ["dracon"]
  }
];

const regionParCle = (c) => REGIONS.find((r) => r.cle === c) || null;
const zoneParCle = (c) => ZONES_BUTIN.find((z) => z.cle === c) || null;

/* Une région est franchie quand chacune de ses créatures a été vaincue au
   moins une fois : on ne progresse pas en farmant le rat le plus facile. */
function regionFranchie(perso, cle) {
  const r = regionParCle(cle);
  if (!r) return false;
  const v = (perso && perso.vaincus) || {};
  return r.creatures.every((c) => v[c]);
}

function regionOuverte(perso, cle) {
  const r = regionParCle(cle);
  if (!r) return false;
  return !r.requiert || regionFranchie(perso, r.requiert);
}

// Les zones de butin s'ouvrent toutes ensemble, quand les cinq régions sont franchies.
const butinOuvert = (perso) => REGIONS.every((r) => regionFranchie(perso, r.cle));

function progressionMonde(perso) {
  const faites = REGIONS.filter((r) => regionFranchie(perso, r.cle)).length;
  return { faites, total: REGIONS.length, butin: butinOuvert(perso) };
}
