/* LES SIX ROYAUMES — adversaires et progression

   Les ennemis ne sont pas de simples sacs de points de vie : chacun a un profil
   qui met une classe en difficulté. Le Golem punit les frappeurs sans percée,
   la Guivre punit les lents, le Spectre punit les fragiles. Le joueur doit donc
   composer avec ses faiblesses au lieu d'empiler une seule caractéristique. */

const BESTIAIRE = [
  {
    cle: "rat", element: "terre", nom: "Rat des caves", emoji: "🐀", palier: 1, region: "jade",
    note: "Inoffensif ou presque. Sert à prendre ses marques.",
        butin: [{ nom: "Poil de rat", emoji: "🐁", taux: 100 }, { nom: "Queue de rat", emoji: "🪢", taux: 25 }],
    base: { force: 6, vitalite: 28, defense: 2, agilite: 5, chance: 4, vitesse: 7 }
  },
  {
    cle: "bandit", element: "electrique", nom: "Détrousseur", emoji: "🗡️", palier: 2, region: "jade",
    note: "Rapide et chanceux : il critique souvent.",
        butin: [{ nom: "Bourse volée", emoji: "💰", taux: 100 }, { nom: "Dague ébréchée", emoji: "🗡️", taux: 30 }],
    base: { force: 10, vitalite: 40, defense: 4, agilite: 8, chance: 10, vitesse: 10 }
  },
  {
    cle: "golem", element: "terre", nom: "Golem d'argile", emoji: "🗿", palier: 3, region: "rempart",
    note: "Armure épaisse. Sans percée d'armure, les coups s'écrasent dessus.",
        butin: [{ nom: "Pierre de granite", emoji: "🪨", taux: 100 }, { nom: "Granite édulcoré", emoji: "💎", taux: 20 }],
    base: { force: 12, vitalite: 70, defense: 12, agilite: 2, chance: 3, vitesse: 3 }
  },
  {
    cle: "spectre", element: "vent", nom: "Spectre des dunes", emoji: "👻", palier: 4, region: "arene",
    note: "Esquive énormément et riposte. Frapper fort ne suffit pas.",
        butin: [{ nom: "Voile spectral", emoji: "🌫️", taux: 100 }, { nom: "Larme de brume", emoji: "💧", taux: 18 }],
    base: { force: 14, vitalite: 45, defense: 5, agilite: 16, chance: 12, vitesse: 13 }
  },
  {
    cle: "guivre", element: "feu", nom: "Guivre des sables", emoji: "🐉", palier: 5, region: "sifreud",
    note: "Frappe très fort et rejoue. Les lents ne voient pas la fin du combat.",
        butin: [{ nom: "Écaille de guivre", emoji: "🟫", taux: 100 }, { nom: "Croc de guivre", emoji: "🦷", taux: 22 }],
    base: { force: 15, vitalite: 76, defense: 10, agilite: 8, chance: 10, vitesse: 11 }
  },

  /* ---------- Forêt de Jade ---------- */
  {
    cle: "sylphe", element: "herbe", nom: "Sylphe de jade", emoji: "🦋", palier: 2, region: "jade",
    note: "Insaisissable. Elle esquive plus qu'elle n'encaisse.",
    base: { force: 8, vitalite: 34, defense: 3, agilite: 14, chance: 8, vitesse: 12, intelligence: 6, sagesse: 5 },
    butin: [{ nom: "Poussière de jade", emoji: "✨", taux: 100 }, { nom: "Aile de sylphe", emoji: "🪽", taux: 24 }]
  },

  /* ---------- Rempart des Loumilues ---------- */
  {
    cle: "sentinelle", element: "terre", nom: "Sentinelle de pierre", emoji: "🛡️", palier: 3, region: "rempart",
    note: "Elle ne bouge pas. Elle n'a pas à bouger.",
    base: { force: 11, vitalite: 62, defense: 15, agilite: 2, chance: 4, vitesse: 3, intelligence: 5, sagesse: 10 },
    butin: [{ nom: "Éclat de rempart", emoji: "🧱", taux: 100 }, { nom: "Œil de sentinelle", emoji: "👁️", taux: 20 }]
  },
  {
    cle: "loumilue", element: "herbe", nom: "Loumilue enragée", emoji: "🐗", palier: 3, region: "rempart",
    note: "Charge sans prévenir. Elle frappe fort et n'a aucune patience.",
    base: { force: 16, vitalite: 52, defense: 6, agilite: 6, chance: 9, vitesse: 11, intelligence: 3, sagesse: 3 },
    butin: [{ nom: "Défense de loumilue", emoji: "🦴", taux: 100 }, { nom: "Cuir épais", emoji: "🟤", taux: 28 }]
  },

  /* ---------- Arène Enflammée ---------- */
  {
    cle: "gladiateur", element: "feu", nom: "Gladiateur ardent", emoji: "⚔️", palier: 4, region: "arene",
    note: "Il se renforce entre deux coups. Le laisser respirer coûte cher.",
    base: { force: 17, vitalite: 66, defense: 10, agilite: 8, chance: 10, vitesse: 10, intelligence: 7, sagesse: 12 },
    butin: [{ nom: "Sable brûlant", emoji: "🏜️", taux: 100 }, { nom: "Laurier d'arène", emoji: "🏅", taux: 22 }]
  },
  {
    cle: "salamandre", element: "feu", nom: "Salamandre", emoji: "🦎", palier: 4, region: "arene",
    note: "Ses flammes traversent les armures. Se cacher derrière son bouclier ne sert à rien.",
    base: { force: 15, vitalite: 54, defense: 7, agilite: 10, chance: 12, vitesse: 12, intelligence: 15, sagesse: 8 },
    butin: [{ nom: "Écaille tiède", emoji: "🔶", taux: 100 }, { nom: "Braise vivante", emoji: "🔥", taux: 18 }]
  },

  /* ---------- Village Saint Sifreud Nitch ---------- */
  {
    cle: "villageois", element: "terre", nom: "Villageois possédé", emoji: "🧟", palier: 5, region: "sifreud",
    note: "Il ne sent plus les coups. Il faudra vraiment le mettre à terre.",
    base: { force: 16, vitalite: 88, defense: 9, agilite: 5, chance: 7, vitesse: 6, intelligence: 4, sagesse: 6 },
    butin: [{ nom: "Chapelet usé", emoji: "📿", taux: 100 }, { nom: "Dent de possédé", emoji: "🦷", taux: 26 }]
  },
  {
    cle: "precheur", element: "electrique", nom: "Prêcheur fou", emoji: "🕯️", palier: 5, region: "sifreud",
    note: "Il soigne ses ouailles et vous maudit. Le combat s'éternise si on ne le presse pas.",
    base: { force: 14, vitalite: 62, defense: 8, agilite: 7, chance: 10, vitesse: 8, intelligence: 20, sagesse: 20 },
    butin: [{ nom: "Cire noire", emoji: "🕯️", taux: 100 }, { nom: "Page arrachée", emoji: "📜", taux: 20 }]
  },

  /* ---------- Ville des Noobs ---------- */
  {
    cle: "apprenti", element: "electrique", nom: "Apprenti surarmé", emoji: "🗡️", palier: 6, region: "noobs",
    note: "Tout l'équipement, aucune technique. Ça suffit largement à faire mal.",
    base: { force: 22, vitalite: 70, defense: 12, agilite: 8, chance: 14, vitesse: 11, intelligence: 8, sagesse: 4 },
    butin: [{ nom: "Panoplie dépareillée", emoji: "🎒", taux: 100 }, { nom: "Lame trop grande", emoji: "🗡️", taux: 24 }]
  },
  {
    cle: "marchand", element: "herbe", nom: "Marchand véreux", emoji: "💼", palier: 6, region: "noobs",
    note: "Il achète du temps et revend des coups. Étonnamment coriace.",
    base: { force: 17, vitalite: 82, defense: 14, agilite: 9, chance: 18, vitesse: 9, intelligence: 12, sagesse: 16 },
    butin: [{ nom: "Bourse trafiquée", emoji: "👝", taux: 100 }, { nom: "Contrat douteux", emoji: "📄", taux: 16 }]
  },
  {
    cle: "champion", element: "vent", nom: "Champion du bac à sable", emoji: "🏆", palier: 7, region: "noobs",
    note: "Invaincu — dans sa catégorie. Il compte bien le rester.",
    base: { force: 24, vitalite: 92, defense: 15, agilite: 13, chance: 15, vitesse: 14, intelligence: 11, sagesse: 12 },
    butin: [{ nom: "Trophée en plastique", emoji: "🏆", taux: 100 }, { nom: "Ceinture de champion", emoji: "🥇", taux: 14 }]
  },

  /* ---------- Habitants des zones de butin ---------- */
  {
    cle: "ecailleux", element: "terre", nom: "Écailleux", emoji: "🐢", palier: 8, region: "cuicuirasse",
    note: "Une carapace sur une carapace. Il faut percer, pas cogner.",
    base: { force: 20, vitalite: 110, defense: 26, agilite: 4, chance: 8, vitesse: 5, intelligence: 8, sagesse: 14 },
    butin: [{ nom: "Plaque de carapace", emoji: "🛡️", taux: 100 }, { nom: "Carapace intacte", emoji: "💠", taux: 15 }]
  },
  {
    cle: "traqueur", element: "vent", nom: "Traqueur normand", emoji: "🏹", palier: 8, region: "normand",
    note: "Il tire avant vous, et souvent deux fois.",
    base: { force: 24, vitalite: 82, defense: 10, agilite: 20, chance: 20, vitesse: 24, intelligence: 10, sagesse: 8 },
    butin: [{ nom: "Flèche encochée", emoji: "🏹", taux: 100 }, { nom: "Cor de chasse", emoji: "📯", taux: 15 }]
  },
  {
    cle: "ombrelune", element: "electrique", nom: "Ombrelune", emoji: "🌒", palier: 9, region: "epseinubul",
    note: "Ses sorts ignorent l'armure et retournent parfois vos propres coups.",
    base: { force: 26, vitalite: 88, defense: 12, agilite: 16, chance: 18, vitesse: 16, intelligence: 30, sagesse: 24 },
    butin: [{ nom: "Fragment d'ombre", emoji: "🌑", taux: 100 }, { nom: "Larme d'Epseinubul", emoji: "💜", taux: 12 }]
  },
  {
    cle: "dracon", element: "feu", nom: "Draconnet", emoji: "🦖", palier: 9, region: "plaines",
    note: "Le rejeton d'Asablok. Déjà plus dur que tout ce que vous avez croisé.",
    base: { force: 30, vitalite: 120, defense: 18, agilite: 14, chance: 16, vitesse: 18, intelligence: 18, sagesse: 16 },
    butin: [{ nom: "Écaille de draconnet", emoji: "🟧", taux: 100 }, { nom: "Griffe acérée", emoji: "🪝", taux: 14 }]
  },

  /* ---------- LES QUATRE BOSS ----------
     `equipeMin` = nombre de combattants nécessaires. Ce n'est pas une barrière
     artificielle : leurs statistiques rendent le combat solo perdu d'avance,
     et le jeu le dit clairement avant d'engager.

     Ces chiffres ne sont pas choisis à vue. Un boss ne grandit pas avec le
     joueur (`echelle = 1`) : il faut donc le calibrer sur le niveau auquel on
     l'affronte — 18, 20, 24 et 28. `test-equilibrage.js` mesure les deux
     colonnes qui comptent : seul, on perd presque toujours ; avec l'équipe
     exigée, on l'emporte environ une fois sur deux. Toucher une valeur ici
     sans relancer ce test, c'est casser la seule promesse du jeu. */
  {
    cle: "carapacon", element: "terre", nom: "Carapaçon", emoji: "🦂", palier: 10, region: "cuicuirasse",
    boss: true, equipeMin: 2,
    note: "Sa carapace absorbe presque tout. Il faut quelqu'un pour percer l'armure pendant qu'un autre encaisse.",
    base: { force: 32, vitalite: 900, defense: 136, agilite: 17, chance: 28, vitesse: 20, intelligence: 34, sagesse: 61 },
    butin: [{ nom: "Carapace de Carapaçon", emoji: "🛡️", taux: 100 }, { nom: "Dard sculpté", emoji: "🗡️", taux: 20 }, { nom: "Cœur cuirassé", emoji: "💎", taux: 6 }]
  },
  {
    cle: "meutier", element: "vent", nom: "Le Meutier", emoji: "🐺", palier: 11, region: "normand",
    boss: true, equipeMin: 2,
    note: "Il ouvre toujours, rejoue sans cesse, et vise le plus faible. Il faut lui donner plusieurs cibles.",
    base: { force: 58, vitalite: 890, defense: 32, agilite: 52, chance: 42, vitesse: 58, intelligence: 28, sagesse: 24 },
    butin: [{ nom: "Fourrure du Meutier", emoji: "🐺", taux: 100 }, { nom: "Croc de meute", emoji: "🦷", taux: 20 }, { nom: "Cor du chef", emoji: "📯", taux: 6 }]
  },
  {
    cle: "epseinubul", element: "electrique", nom: "Epseinubul", emoji: "👁️‍🗨️", palier: 12, region: "epseinubul",
    boss: true, equipeMin: 3,
    note: "Ses sorts traversent toutes les armures. Sans sagesse pour tenir et intelligence pour riposter, l'équipe fond.",
    base: { force: 74, vitalite: 683, defense: 37, agilite: 33, chance: 48, vitesse: 37, intelligence: 85, sagesse: 70 },
    butin: [{ nom: "Œil d'Epseinubul", emoji: "👁️", taux: 100 }, { nom: "Grimoire maudit", emoji: "📕", taux: 18 }, { nom: "Cœur de l'île", emoji: "💜", taux: 5 }]
  },
  {
    cle: "asablok", element: "feu", nom: "Asablok", emoji: "🐲", palier: 14, region: "plaines",
    boss: true, equipeMin: 3, final: true,
    note: "Le roi des dragons. Aucune faiblesse, aucune pitié. Il faut une équipe complète et de la patience.",
    base: { force: 102, vitalite: 1260, defense: 67, agilite: 45, chance: 57, vitesse: 54, intelligence: 76, sagesse: 67 },
    butin: [{ nom: "Écaille d'Asablok", emoji: "🟥", taux: 100 }, { nom: "Cœur de braise", emoji: "🔥", taux: 15 }, { nom: "Couronne du roi dragon", emoji: "👑", taux: 5 }]
  }
];

/* Les créatures disposent aussi de sorts : sans cela, l'adversaire se
   contenterait de frapper et le combat n'aurait aucun relief. */
const SORTS_MONSTRE = {
  commun: [
    { nom: "Morsure", type: "degats", degats: { force: .8 }, texte: "Une attaque directe." },
    { nom: "Charge", type: "degats", degats: { force: .5, vitesse: .3 }, texte: "Se jette dans l'élan." },
    { nom: "Posture", type: "boost", cible: ["defense"], texte: "Se ramasse pour encaisser." }
  ],
  golem: [
    { nom: "Poing de pierre", type: "degats", degats: { force: .6, defense: .4 }, texte: "Frappe de tout son poids." },
    { nom: "Durcissement", type: "boost", cible: ["defense"], texte: "L'argile se change en roche." },
    { nom: "Éboulement", type: "degats", degats: { defense: .8 }, texte: "S'effondre sur sa cible." }
  ],
  spectre: [
    { nom: "Effleurement", type: "degats", degats: { agilite: .7 }, texte: "Traverse l'armure comme un souffle.", perceArmure: .5 },
    { nom: "Évanescence", type: "boost", cible: ["agilite", "vitesse"], texte: "Devient presque intangible." },
    { nom: "Cri glaçant", type: "degats", degats: { force: .4, chance: .4 }, texte: "Un hurlement qui fige le sang." }
  ],
  /* Le Carapaçon frappe au dard, pas au poing : sans cela, un tank très
     défensif encaissait ses coups indéfiniment et le battait seul — l'exact
     contraire de ce que ce boss est censé enseigner. */
  carapacon: [
    { nom: "Dard sculpté", type: "degats", degats: { force: .9 }, texte: "Le dard cherche le défaut de l'armure.", perceArmure: .42 },
    { nom: "Repli d'écailles", type: "boost", cible: ["defense", "sagesse"], texte: "Il se referme sur lui-même." },
    { nom: "Ruée de carapace", type: "degats", degats: { force: .5, defense: .5 }, texte: "Il charge de tout son blindage." },
    { nom: "Venin lent", type: "degats", degats: { force: .4, sagesse: .5 }, texte: "Un venin qui ronge sous l'armure.", perceArmure: .53 }
  ],
  /* Le Meutier ouvre, rejoue, et vise le plus faible. Ses crocs entament
     l'armure : sinon un tank patient le battait seul, ce qui vide sa terre de
     tout intérêt — on n'y apprend plus rien sur la vitesse. */
  meutier: [
    { nom: "Morsure de meute", type: "degats", degats: { force: .8, vitesse: .4 }, texte: "La meute mord toujours au même endroit.", perceArmure: .55 },
    { nom: "Hurlement", type: "boost", cible: ["vitesse", "force"], texte: "L'appel monte, et la meute répond." },
    { nom: "Traque", type: "degats", degats: { vitesse: .7, agilite: .5 }, texte: "Il court plus vite que la fuite.", perceArmure: .6 },
    { nom: "Curée", type: "degats", degats: { force: .6, chance: .5 }, texte: "Il achève ce qui saigne déjà." }
  ],

  /* Sur l'île, la magie passe à travers tout. C'est la leçon du lieu : il faut
     de la sagesse pour tenir, pas une armure. */
  epseinubul: [
    { nom: "Regard d'Epseinubul", type: "degats", degats: { force: .9, intelligence: .3 }, texte: "Il vous voit avant que vous n'entriez.", perceArmure: .8 },
    { nom: "Voile d'ombre", type: "boost", cible: ["defense", "sagesse"], texte: "L'air s'épaissit autour de lui." },
    { nom: "Retour de sort", type: "degats", degats: { force: .6, sagesse: .6 }, texte: "Votre propre sort vous revient dessus.", perceArmure: .6 },
    { nom: "Chant de l'île", type: "boost", cible: ["force", "intelligence"], texte: "L'île chante, et il devient plus grand." }
  ],

  asablok: [
    { nom: "Souffle ardent", type: "degats", degats: { force: 1.0 }, texte: "Un torrent de flammes.", perceArmure: .4 },
    { nom: "Écailles de braise", type: "boost", cible: ["defense", "force"], texte: "Ses écailles rougeoient." },
    { nom: "Coup de queue", type: "degats", degats: { force: .6, vitesse: .4 }, texte: "Balaye tout sur son passage." },
    { nom: "Rugissement", type: "boost", cible: ["force", "chance"], texte: "Le sol tremble. Sa fureur monte." }
  ]
};

/* L'ennemi est mis à l'échelle du niveau du joueur, avec une légère variation :
   un même monstre n'est jamais exactement le même deux fois. */
function creerEnnemi(cle, niveauJoueur) {
  const m = BESTIAIRE.find((x) => x.cle === cle) || BESTIAIRE[0];
  // Un boss est un rendez-vous fixe, pas un adversaire qui grandit avec vous :
  // le mettre à l'échelle rendrait le combat éternellement hors de portée.
  const echelle = m.boss ? 1 : 1 + (niveauJoueur - 1) * .13;
  const stats = {};
  Object.keys(m.base).forEach((s) => {
    const v = m.base[s] * echelle * (.92 + Math.random() * .16);
    stats[s] = Math.max(1, Math.round(v));
  });
  return {
    classe: "monstre", cle: m.cle, nom: m.nom, emoji: m.emoji, element: m.element,
    sorts: SORTS_MONSTRE[m.cle] || SORTS_MONSTRE.commun,
    niveau: Math.max(1, niveauJoueur + m.palier - 3),
    stats, pv: stats.vitalite, pvMax: stats.vitalite
  };
}

// Récompense : un adversaire plus coriace rapporte davantage.
function xpGagne(monstre, niveauJoueur) {
  const m = BESTIAIRE.find((x) => x.cle === monstre.cle) || BESTIAIRE[0];
  return Math.round((26 + m.palier * 17) * (1 + (niveauJoueur - 1) * .12));
}

/* Montée de niveau : les gains suivent le profil de la classe (`parNiveau`),
   plus 3 points libres pour que le joueur infléchisse son personnage. */
function monterNiveau(perso) {
  const c = CLASSES[perso.classe];
  if (perso.niveau >= NIVEAU_MAX) return {};      // le centième est le dernier
  perso.niveau++;
  const gains = {};
  Object.keys(c.parNiveau).forEach((s) => {
    // partie fixe + petite part aléatoire, pour éviter des niveaux identiques
    const g = Math.max(1, Math.round(c.parNiveau[s] * (.85 + Math.random() * .35)));
    perso.stats[s] = (perso.stats[s] || 0) + g;
    gains[s] = g;
  });
  perso.points += 8;
  perso.xpRequis = xpPourNiveau(perso.niveau);
  perso.pv = perso.stats.vitalite;

  // Un sort de plus tous les cinq niveaux. La liste est recalculée depuis le
  // niveau, jamais accumulée à la main : impossible de la désynchroniser.
  // `perso.sorts` est ce qu'il EMPORTE — six au plus ; le reste du grimoire
  // reste accessible depuis la fiche.
  perso.sorts = sortsDeCombat(perso);
  perso.sortAppris = sortDuNiveau(perso.classe, perso.niveau);

  return gains;
}


/* Tirage du butin. Un objet à 100 % tombe toujours, les autres se méritent :
   c'est ce qui donne envie de retourner voir la même créature. */
function tirerButin(monstre) {
  const m = BESTIAIRE.find((x) => x.cle === monstre.cle);
  if (!m || !m.butin) return [];
  return m.butin.filter((o) => Math.random() * 100 < o.taux);
}

function ajouterAuSac(perso, objets) {
  perso.sac = perso.sac || {};
  objets.forEach((o) => {
    perso.sac[o.nom] = perso.sac[o.nom] || { emoji: o.emoji, n: 0, taux: o.taux };
    perso.sac[o.nom].n++;
  });
}


/* ---------- COMPAGNONS ----------
   L'entraide, version jouable en solo : on recrute des héros des autres
   classes, qui combattent à vos côtés et agissent d'eux-mêmes.

   Ils sont volontairement un cran en dessous du héros du joueur (`RATIO`) :
   une équipe doit aider, pas jouer à votre place. Le jour où le multijoueur
   arrivera, de vrais joueurs prendront simplement ces places. */

const RATIO_COMPAGNON = .8;
const EQUIPE_MAX = 3;          // le joueur + deux compagnons

function creerCompagnon(cle, niveau) {
  const c = CLASSES[cle];
  if (!c) return null;
  const perso = creerPersonnage(cle);
  for (let n = 1; n < niveau; n++) monterNiveau(perso);

  // Un compagnon n'a personne pour répartir ses points libres : on les place
  // pour lui, sur le profil de sa classe. Sans cela il décrocherait de plus en
  // plus au fil des niveaux, et l'équipe ne servirait plus à rien haut niveau.
  const profil = Object.keys(c.parNiveau);
  for (let i = 0; perso.points > 0; i++) {
    const s = profil[i % profil.length];
    perso.stats[s] += s === "vitalite" ? 5 : 1;
    perso.points--;
  }

  Object.keys(perso.stats).forEach((s) => {
    perso.stats[s] = Math.max(1, Math.round(perso.stats[s] * RATIO_COMPAGNON));
  });
  perso.pv = perso.stats.vitalite;
  perso.points = 0;
  perso.compagnon = true;
  return perso;
}

// Recrutables une fois la 3e région franchie : avant, le joueur doit d'abord
// apprendre à se débrouiller seul.
const compagnonsDebloques = (perso) => regionFranchie(perso, "arene");

function equipeDe(perso, clesCompagnons, niveau) {
  const equipe = [perso];
  (clesCompagnons || []).slice(0, EQUIPE_MAX - 1).forEach((cle) => {
    const c = creerCompagnon(cle, niveau || perso.niveau);
    if (c) equipe.push(c);
  });
  return equipe;
}

// Combien de combattants ce monstre exige-t-il ?
const equipeRequise = (cle) => {
  const m = BESTIAIRE.find((x) => x.cle === cle);
  return (m && m.equipeMin) || 1;
};
