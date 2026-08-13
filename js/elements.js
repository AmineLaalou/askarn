/* ASKARN — les cinq éléments

   Chaque combattant appartient à un élément, et chaque élément en bat un autre
   dans un cycle fermé :

       feu → herbe → terre → électrique → vent → feu

   « A bat B » veut dire deux choses à la fois : A frappe B plus fort (×1.35),
   et B frappe A moins fort (×0.75). Une seule relation à retenir, et elle se
   lit dans les deux sens — c'est ce qui rend le cycle mémorisable après deux
   combats au lieu d'exiger un tableau.

   Pourquoi un cycle de cinq et pas un tableau complet : avec cinq éléments,
   chacun a exactement une proie et un prédateur. Aucun élément n'est le
   meilleur, aucun n'est à éviter, et le joueur peut choisir son héros sans
   consulter une grille de vingt-cinq cases.

   L'élément ne remplace pas les caractéristiques : il les module. Un mauvais
   appariement se rattrape en jouant mieux ; il ne condamne pas le combat. */

const ELEMENTS = {
  feu: {
    nom: "Feu", emoji: "🔥", couleur: "#ff9a5c",
    bat: "herbe",
    texte: "Brûle ce qui pousse. Ne peut rien contre le vent qui le disperse."
  },
  herbe: {
    nom: "Herbe", emoji: "🌿", couleur: "#8fd694",
    bat: "terre",
    texte: "Ses racines fendent la pierre. Le feu en fait ce qu'il veut."
  },
  terre: {
    nom: "Terre", emoji: "🪨", couleur: "#c9a97e",
    bat: "electrique",
    texte: "Avale la foudre sans broncher. Les racines la retournent."
  },
  electrique: {
    nom: "Électrique", emoji: "⚡", couleur: "#ffe08a",
    bat: "vent",
    texte: "Court plus vite que l'air. La terre l'absorbe."
  },
  vent: {
    nom: "Vent", emoji: "🌪️", couleur: "#cfe4f5",
    bat: "feu",
    texte: "Disperse les flammes. La foudre le traverse."
  }
};

const AVANTAGE = 1.35;      // on frappe l'élément qu'on domine
const DESAVANTAGE = .75;    // on frappe celui qui nous domine

const CLES_ELEMENTS = Object.keys(ELEMENTS);
const elementDe = (cle) => ELEMENTS[cle] || null;

// Qui domine qui — l'inverse de `bat`, utile pour l'affichage.
function domineePar(cle) {
  return CLES_ELEMENTS.find((k) => ELEMENTS[k].bat === cle) || null;
}

/* Le multiplicateur d'un coup. Sans élément d'un côté ou de l'autre — une
   créature neutre, un sort générique — on ne modifie rien : l'absence
   d'élément n'est jamais une punition. */
function multiplicateurElement(attaquant, defenseur) {
  const a = ELEMENTS[attaquant];
  const d = ELEMENTS[defenseur];
  if (!a || !d || attaquant === defenseur) return 1;
  if (a.bat === defenseur) return AVANTAGE;
  if (d.bat === attaquant) return DESAVANTAGE;
  return 1;
}

// Comment le dire au joueur, en un mot, au moment où le coup part.
function verdictElement(mult) {
  if (mult > 1) return { cle: "efficace", texte: "c'est efficace" };
  if (mult < 1) return { cle: "resiste", texte: "ça résiste" };
  return null;
}
