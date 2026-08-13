/* ASKARN — équipement et forge

   Le butin ne devait pas rester un tableau de chasse : jusqu'ici on ramassait
   des poils de rat et des écailles sans jamais rien en faire. La forge répond
   à ça — chaque matériau a une recette qui le transforme en quelque chose
   qu'on porte, et qu'on sent en combat.

   HUIT EMPLACEMENTS, un par pièce, comme dans les jeux du genre :
   arme, casque, cape, amulette, anneau, bracelet, ceinture, bottes. Un seul
   objet par emplacement — c'est ce qui rend le choix intéressant, sinon on
   empile tout et il n'y a plus de décision.

   TROIS PALIERS, calés sur la progression du monde :
     apprenti   matériaux de la Forêt et du Rempart      dès le niveau 1
     aguerri    Arène, Village, Ville des Noobs          niveau 8
     legendaire terres de butin et boss                  niveau 16

   Règle d'équilibrage : une panoplie complète ne doit pas remplacer le talent.
   Les bonus sont volontairement modestes — l'équipement est la marge que le
   joueur gagne en explorant, pas un raccourci vers la fin du jeu. Les taux de
   victoire de `test-equilibrage.js` sont mesurés SANS équipement : ce qu'on
   porte s'ajoute par-dessus cette référence.

   Un objet peut porter un élément : il ne change pas celui du héros, il colore
   seulement sa présentation. La nature d'un personnage ne s'achète pas. */

const EMPLACEMENTS = [
  { cle: "arme", nom: "Arme", emoji: "⚔️" },
  { cle: "casque", nom: "Casque", emoji: "🪖" },
  { cle: "cape", nom: "Cape", emoji: "🧥" },
  { cle: "amulette", nom: "Amulette", emoji: "📿" },
  { cle: "anneau", nom: "Anneau", emoji: "💍" },
  { cle: "bracelet", nom: "Bracelet", emoji: "⌚" },
  { cle: "ceinture", nom: "Ceinture", emoji: "🎗️" },
  { cle: "bottes", nom: "Bottes", emoji: "🥾" }
];

const PALIERS = {
  apprenti: { nom: "Apprenti", niveau: 1, couleur: "#9aa4bf" },
  aguerri: { nom: "Aguerri", niveau: 8, couleur: "#9fb4ff" },
  legendaire: { nom: "Légendaire", niveau: 16, couleur: "#f0c46a" }
};

/* Les recettes. `recette` liste des matériaux du Sac par leur nom exact —
   ceux que lâchent les créatures dans `monde.js`. Si un nom change là-bas, la
   recette devient infabricable : c'est voulu, on préfère une recette morte à
   un objet qui se fabriquerait avec rien. */
const OBJETS = [
  /* ---------- Palier apprenti : Forêt de Jade et Rempart ---------- */
  {
    cle: "epee-jade", nom: "Épée de jade", emoji: "🗡️", emplacement: "arme",
    palier: "apprenti", element: "herbe",
    texte: "Une lame verte, légère, qui siffle en coupant l'air.",
    bonus: { force: 6, agilite: 2 },
    recette: { "Poussière de jade": 3, "Dague ébréchée": 1, "Poil de rat": 2 }
  },
  {
    cle: "heaume-rempart", nom: "Heaume du Rempart", emoji: "🪖", emplacement: "casque",
    palier: "apprenti", element: "terre",
    texte: "Taillé dans un éclat du mur. Il pèse ce que pèse une certitude.",
    bonus: { defense: 5, vitalite: 12 },
    recette: { "Éclat de rempart": 3, "Pierre de granite": 2 }
  },
  {
    cle: "cape-sylphe", nom: "Cape de sylphe", emoji: "🧥", emplacement: "cape",
    palier: "apprenti", element: "vent",
    texte: "Si fine qu'on la croit absente, jusqu'au premier coup qu'elle détourne.",
    bonus: { agilite: 5, vitesse: 3 },
    recette: { "Aile de sylphe": 2, "Poussière de jade": 2, "Voile spectral": 1 }
  },
  {
    cle: "amulette-rate", nom: "Amulette du rat", emoji: "📿", emplacement: "amulette",
    palier: "apprenti",
    texte: "Personne n'en est fier. Tout le monde en porte une au début.",
    bonus: { chance: 4, vitalite: 8 },
    recette: { "Queue de rat": 2, "Poil de rat": 4 }
  },
  {
    cle: "anneau-bourse", nom: "Anneau du détrousseur", emoji: "💍", emplacement: "anneau",
    palier: "apprenti", element: "electrique",
    texte: "Il a servi à voler bien avant de servir à se battre.",
    bonus: { chance: 5, vitesse: 2 },
    recette: { "Bourse volée": 2, "Dague ébréchée": 1 }
  },
  {
    cle: "bracelet-loumilue", nom: "Bracelet de loumilue", emoji: "⌚", emplacement: "bracelet",
    palier: "apprenti", element: "herbe",
    texte: "Du cuir qui a déjà encaissé une charge. Il sait comment ça se passe.",
    bonus: { force: 4, defense: 3 },
    recette: { "Défense de loumilue": 1, "Cuir épais": 2 }
  },
  {
    cle: "ceinture-granite", nom: "Ceinture de granite", emoji: "🎗️", emplacement: "ceinture",
    palier: "apprenti", element: "terre",
    texte: "On ne la met pas pour être beau.",
    bonus: { vitalite: 18, defense: 2 },
    recette: { "Pierre de granite": 3, "Granite édulcoré": 1 }
  },
  {
    cle: "bottes-sentinelle", nom: "Bottes de sentinelle", emoji: "🥾", emplacement: "bottes",
    palier: "apprenti", element: "terre",
    texte: "Faites pour tenir en place. Elles y arrivent très bien.",
    bonus: { defense: 4, sagesse: 3 },
    recette: { "Œil de sentinelle": 1, "Éclat de rempart": 2 }
  },

  /* ---------- Palier aguerri : Arène, Village, Ville des Noobs ---------- */
  {
    cle: "lame-arene", nom: "Lame de l'Arène", emoji: "⚔️", emplacement: "arme",
    palier: "aguerri", element: "feu",
    texte: "Chauffée par en dessous pendant tout un été. Elle n'a jamais refroidi.",
    bonus: { force: 14, chance: 5, intelligence: 4 },
    recette: { "Laurier d'arène": 2, "Braise vivante": 1, "Sable brûlant": 3 }
  },
  {
    cle: "casque-possede", nom: "Heaume du possédé", emoji: "🪖", emplacement: "casque",
    palier: "aguerri",
    texte: "Il ne protège pas mieux. Simplement, on ne sent plus les coups.",
    bonus: { vitalite: 30, sagesse: 6 },
    recette: { "Dent de possédé": 2, "Chapelet usé": 3 }
  },
  {
    cle: "cape-precheur", nom: "Cape du prêcheur", emoji: "🧥", emplacement: "cape",
    palier: "aguerri", element: "electrique",
    texte: "Encore tiède. Il ne dormait jamais.",
    bonus: { intelligence: 10, sagesse: 8 },
    recette: { "Cire noire": 3, "Page arrachée": 2 }
  },
  {
    cle: "amulette-champion", nom: "Amulette du champion", emoji: "📿", emplacement: "amulette",
    palier: "aguerri", element: "vent",
    texte: "Elle a été gagnée dans une catégorie qu'il ne quittera jamais.",
    bonus: { force: 8, chance: 8, vitesse: 4 },
    recette: { "Trophée en plastique": 2, "Ceinture de champion": 1, "Laurier d'arène": 1 }
  },
  {
    cle: "anneau-marchand", nom: "Anneau du marchand", emoji: "💍", emplacement: "anneau",
    palier: "aguerri", element: "herbe",
    texte: "Il achète du temps. C'est cher, mais ça se revend.",
    bonus: { chance: 10, sagesse: 5 },
    recette: { "Contrat douteux": 1, "Bourse trafiquée": 2 }
  },
  {
    cle: "bracelet-salamandre", nom: "Bracelet de salamandre", emoji: "⌚", emplacement: "bracelet",
    palier: "aguerri", element: "feu",
    texte: "Les flammes passent à travers les armures. Celle-ci les guide.",
    bonus: { intelligence: 12, force: 5 },
    recette: { "Écaille tiède": 3, "Braise vivante": 1 }
  },
  {
    cle: "ceinture-apprenti", nom: "Ceinture de l'apprenti", emoji: "🎗️", emplacement: "ceinture",
    palier: "aguerri", element: "electrique",
    texte: "Tout l'équipement, aucune technique. Ça suffit largement.",
    bonus: { vitalite: 34, force: 6 },
    recette: { "Panoplie dépareillée": 2, "Lame trop grande": 1 }
  },
  {
    cle: "bottes-guivre", nom: "Bottes de guivre", emoji: "🥾", emplacement: "bottes",
    palier: "aguerri", element: "feu",
    texte: "Elles rejouent avant vous. Vous vous y ferez.",
    bonus: { vitesse: 10, agilite: 6 },
    recette: { "Écaille de guivre": 3, "Croc de guivre": 1 }
  },

  /* ---------- Palier légendaire : terres de butin et boss ---------- */
  {
    cle: "lame-asablok", nom: "Croc d'Asablok", emoji: "🗡️", emplacement: "arme",
    palier: "legendaire", element: "feu",
    texte: "Forgée dans ce qui restait du roi des dragons. Elle chauffe toujours.",
    bonus: { force: 30, intelligence: 12, chance: 8 },
    recette: { "Écaille d'Asablok": 2, "Cœur de braise": 1, "Griffe acérée": 2 }
  },
  {
    cle: "casque-carapacon", nom: "Casque de Carapaçon", emoji: "🪖", emplacement: "casque",
    palier: "legendaire", element: "terre",
    texte: "Une carapace sur une carapace. Rien ne passe, rien ne sort.",
    bonus: { defense: 24, vitalite: 60 },
    recette: { "Carapace de Carapaçon": 1, "Plaque de carapace": 3 }
  },
  {
    cle: "cape-ombre", nom: "Cape d'Epseinubul", emoji: "🧥", emplacement: "cape",
    palier: "legendaire", element: "electrique",
    texte: "L'île n'apparaît jamais deux fois au même endroit. Celui qui la porte non plus.",
    bonus: { intelligence: 26, sagesse: 18, agilite: 6 },
    recette: { "Œil d'Epseinubul": 1, "Fragment d'ombre": 3, "Grimoire maudit": 1 }
  },
  {
    cle: "amulette-couronne", nom: "Couronne fondue", emoji: "👑", emplacement: "amulette",
    palier: "legendaire", element: "feu",
    texte: "On ne porte pas la couronne d'un roi dragon. On la refond.",
    bonus: { force: 16, vitalite: 50, sagesse: 14, chance: 10 },
    recette: { "Couronne du roi dragon": 1, "Cœur de l'île": 1, "Cœur cuirassé": 1 }
  },
  {
    cle: "anneau-meute", nom: "Anneau de la meute", emoji: "💍", emplacement: "anneau",
    palier: "legendaire", element: "vent",
    texte: "Ils chassent ensemble. Il vous apprend à faire pareil.",
    bonus: { vitesse: 18, chance: 14, agilite: 8 },
    recette: { "Croc de meute": 2, "Cor du chef": 1, "Fourrure du Meutier": 1 }
  },
  {
    cle: "bracelet-brume", nom: "Bracelet de brume", emoji: "⌚", emplacement: "bracelet",
    palier: "legendaire", element: "vent",
    texte: "Ce qu'il touche hésite une seconde de trop.",
    bonus: { agilite: 18, vitesse: 10, sagesse: 8 },
    recette: { "Larme de brume": 2, "Larme d'Epseinubul": 1, "Voile spectral": 3 }
  },
  {
    cle: "ceinture-draconnet", nom: "Ceinture de draconnet", emoji: "🎗️", emplacement: "ceinture",
    palier: "legendaire", element: "feu",
    texte: "Le rejeton était déjà plus dur que tout ce que vous aviez croisé.",
    bonus: { vitalite: 80, force: 12, defense: 10 },
    recette: { "Écaille de draconnet": 3, "Griffe acérée": 1 }
  },
  {
    cle: "bottes-traqueur", nom: "Bottes du traqueur", emoji: "🥾", emplacement: "bottes",
    palier: "legendaire", element: "electrique",
    texte: "Il tire avant vous, et souvent deux fois. Plus maintenant.",
    bonus: { vitesse: 22, agilite: 12, chance: 6 },
    recette: { "Flèche encochée": 3, "Cor de chasse": 1, "Carapace intacte": 1 }
  }
];

const objetParCle = (cle) => OBJETS.find((o) => o.cle === cle) || null;
const emplacementParCle = (cle) => EMPLACEMENTS.find((e) => e.cle === cle) || null;

/* Ce qui manque pour fabriquer un objet : une liste vide veut dire « on peut ».
   On rend le détail plutôt qu'un simple oui/non, parce que l'intérêt d'une
   recette est de savoir CE QU'il faut aller chercher. */
function manquePour(perso, objet) {
  const sac = (perso && perso.sac) || {};
  return Object.entries(objet.recette)
    .map(([nom, n]) => ({ nom, requis: n, possede: (sac[nom] && sac[nom].n) || 0 }))
    .filter((x) => x.possede < x.requis);
}

const niveauRequis = (objet) => PALIERS[objet.palier].niveau;

function fabricable(perso, objet) {
  if (!perso || perso.niveau < niveauRequis(objet)) return false;
  return manquePour(perso, objet).length === 0;
}

/* Fabriquer : on consomme les matériaux et on range l'objet dans le coffre.
   Rien n'est équipé automatiquement — c'est au joueur de décider ce qu'il
   porte, y compris de garder l'ancien. */
function fabriquer(perso, cleObjet) {
  const objet = objetParCle(cleObjet);
  if (!objet || !fabricable(perso, objet)) return null;

  Object.entries(objet.recette).forEach(([nom, n]) => {
    perso.sac[nom].n -= n;
    if (perso.sac[nom].n <= 0) delete perso.sac[nom];
  });

  perso.coffre = perso.coffre || {};
  perso.coffre[cleObjet] = (perso.coffre[cleObjet] || 0) + 1;
  return objet;
}

function equiper(perso, cleObjet) {
  const objet = objetParCle(cleObjet);
  if (!objet || !(perso.coffre && perso.coffre[cleObjet])) return null;
  perso.equipement = perso.equipement || {};
  perso.equipement[objet.emplacement] = cleObjet;
  return objet;
}

function retirer(perso, emplacement) {
  if (perso.equipement) delete perso.equipement[emplacement];
}

/* La somme des bonus portés. Recalculée à chaque fois plutôt que stockée :
   le jour où un objet change de valeurs, les parties enregistrées suivent. */
function bonusEquipement(perso) {
  const total = {};
  Object.values((perso && perso.equipement) || {}).forEach((cle) => {
    const o = objetParCle(cle);
    if (!o) return;
    Object.entries(o.bonus).forEach(([s, v]) => { total[s] = (total[s] || 0) + v; });
  });
  return total;
}

// Le personnage part au combat avec ses bonus à jour.
function appliquerEquipement(perso) {
  perso.bonus = bonusEquipement(perso);
  return perso.bonus;
}

// Combien de recettes le joueur peut lancer tout de suite — pour le pastiller
// dans l'interface : une forge qui attend doit se voir.
const recettesPretes = (perso) => OBJETS.filter((o) => fabricable(perso, o)).length;
