/* ASKARN — moteur de combat au tour par tour, piloté par le joueur

   Le combat n'est plus calculé d'un bloc : le joueur choisit un sort à chaque
   tour, donc l'état vit entre les décisions. `Combat.ouvrir()` crée une partie,
   `jouer(i)` avance d'un tour et renvoie les événements de ce tour.

   Rôle de chaque caractéristique :
     force / agilité / défense / vitesse  parts variables des dégâts, selon le sort
     vitalite                             points de vie
     defense                              absorbe une part des coups reçus
     agilite                              esquive, et riposte quand on esquive
     chance                               fréquence des coups critiques
     vitesse                              initiative — et rejoue si 4× l'adversaire
     intelligence                         puissance de TOUS les sorts, et percée d'armure
     sagesse                              force et durée des renforcements, résistance aux critiques */

const Combat = (() => {
  "use strict";

  const d100 = () => Math.random() * 100;
  const entre = (a, b) => a + Math.random() * (b - a);
  const attenuation = (v, k) => v / (v + k);

  // Seuil demandé : quatre fois plus rapide, on rejoue — et c'est garanti,
  // pas un jet de dés. Une stat poussée à l'extrême doit payer visiblement.
  const SEUIL_REJOUE = 4;

  function chanceEsquive(agiliteDef, vitesseAtt) {
    return Math.max(2, Math.min(38, agiliteDef * 1.6 - vitesseAtt * .6));
  }
  function chanceCritique(chance) {
    return Math.max(2, Math.min(55, 3 + chance * 1.7));
  }

  /* Valeur d'une stat, boosts en cours compris. Les boosts s'appliquent
     toujours à la valeur de base : ils ne se composent pas entre eux. */
  function stat(c, nom) {
    // L'équipement s'ajoute à la valeur de base AVANT les renforcements : une
    // amulette qui donne +20 force profite donc du +30 % d'un boost. C'est le
    // sens de l'équipement — il vaut plus sur un personnage qui joue bien.
    const base = (c.stats[nom] || 0) + ((c.bonus && c.bonus[nom]) || 0);
    const b = c.boosts && c.boosts[nom];
    return b ? Math.round(base * (1 + b.gain * b.piles)) : base;
  }

  // La sagesse rend les renforcements plus forts et plus longs : c'est la
  // caractéristique de ceux qui préparent le combat au lieu de foncer.
  const gainBoost = (c) => BOOST_GAIN * (1 + attenuation(c.stats.sagesse || 0, 60) * .8);
  const dureeBoost = (c) => BOOST_DUREE + Math.floor((c.stats.sagesse || 0) / 14);

  // L'intelligence multiplie la puissance de tous les sorts : c'est elle qui
  // fait la différence entre réciter une formule et la maîtriser.
  const puissance = (c) => 1 + attenuation(stat(c, "intelligence") || 0, 55) * .9;

  // La sagesse durcit contre les coups décisifs sans jamais les supprimer.
  const resistanceCritique = (c) => attenuation(stat(c, "sagesse") || 0, 70) * .55;

  function degatsSort(att, def, sort) {
    let brut = 0;
    Object.entries(sort.degats).forEach(([s, part]) => { brut += stat(att, s) * part; });
    brut *= 1.9 * entre(.9, 1.1) * puissance(att);

    /* L'élément module le coup, il ne le décide pas : ×1.35 au mieux, ×0.75 au
       pire. Un mauvais appariement se rattrape en jouant mieux — il ne condamne
       pas le combat. Un sort peut porter son propre élément ; sinon il prend
       celui de son lanceur. */
    const elemAtt = typeof elementDuSort === "function"
      ? elementDuSort(sort, att.element) : (sort.element || att.element);
    const mult = typeof multiplicateurElement === "function"
      ? multiplicateurElement(elemAtt, def.element) : 1;
    brut *= mult;

    const seuilCrit = chanceCritique(stat(att, "chance")) * (1 - resistanceCritique(def));
    const critique = d100() < seuilCrit;
    if (critique) brut *= (CLASSES[att.classe] && CLASSES[att.classe].multiCritique) || 1.75;

    // Une part de l'armure cède devant l'intelligence, en plus de la percée du sort.
    const percee = Math.min(.85, (sort.perceArmure || 0) + attenuation(stat(att, "intelligence") || 0, 90) * .45);
    const armure = stat(def, "defense") * (1 - percee);
    const net = Math.max(1, Math.round(brut * (1 - attenuation(armure, 36))));
    return { montant: net, critique, element: mult !== 1 ? mult : 0 };
  }

  function appliquerBoost(c, sort, evts) {
    c.boosts = c.boosts || {};
    const montes = [];
    sort.cible.forEach((s) => {
      const cur = c.boosts[s];
      if (cur && cur.piles >= BOOST_MAX) {
        cur.tours = dureeBoost(c);             // on rafraîchit la durée sans empiler davantage
        return;
      }
      c.boosts[s] = { piles: (cur ? cur.piles : 0) + 1, tours: dureeBoost(c), gain: gainBoost(c) };
      montes.push(s);
    });
    evts.push({ type: "boost", acteur: c.nom, sort: sort.nom, stats: sort.cible, plafond: montes.length === 0 });
    // Un gain de vitalité soigne d'autant, sinon la stat ne servirait à rien en cours de combat.
    if (sort.cible.includes("vitalite")) {
      const gain = Math.round(c.stats.vitalite * gainBoost(c) * .5);
      c.pv = Math.min(stat(c, "vitalite"), c.pv + gain);
      evts.push({ type: "soin", acteur: c.nom, montant: gain, pv: c.pv });
    }
  }

  /* ---------- Recharges ----------
     Un sort qui vient d'être lancé se referme pour `recharge` tours de son
     lanceur. On compte en tours du lanceur, pas en tours de jeu : un
     combattant lent ne doit pas voir ses sorts revenir plus vite parce que
     l'adversaire a joué entre-temps. */

  const sortPret = (c, sort) => !(c.recharges && c.recharges[sort.nom] > 0);

  function engagerRecharge(c, sort) {
    if (!sort.recharge) return;
    c.recharges = c.recharges || {};
    // +1 : la fin de ce tour-ci décomptera aussitôt une unité.
    c.recharges[sort.nom] = sort.recharge + 1;
  }

  function refroidir(c, evts) {
    if (!c.recharges) return;
    Object.keys(c.recharges).forEach((nom) => {
      if (--c.recharges[nom] <= 0) {
        delete c.recharges[nom];
        evts.push({ type: "pret", acteur: c.nom, sort: nom });
      }
    });
  }

  // Le sort réellement lancé : celui qu'on demande s'il est disponible, sinon
  // le premier qui l'est. Le moteur ne reste jamais bloqué sur un tour vide.
  function sortJouable(c, sort) {
    if (sort && sortPret(c, sort)) return sort;
    return c.sorts.find((s) => sortPret(c, s)) || sort || c.sorts[0];
  }

  function vieillirBoosts(c, evts) {
    if (!c.boosts) return;
    Object.keys(c.boosts).forEach((s) => {
      c.boosts[s].tours--;
      if (c.boosts[s].tours <= 0) {
        delete c.boosts[s];
        evts.push({ type: "boostFini", acteur: c.nom, stat: s });
      }
    });
  }

  /* Un assaut : esquive éventuelle (et riposte), sinon dégâts. */
  function assaut(att, def, sort, evts) {
    if (d100() < chanceEsquive(stat(def, "agilite"), stat(att, "vitesse"))) {
      evts.push({ type: "esquive", acteur: def.nom, sort: sort.nom });
      if (d100() < stat(def, "agilite") * 1.1) {
        const riposte = degatsSort(def, att, { degats: { force: .5, agilite: .3 } });
        att.pv = Math.max(0, att.pv - riposte.montant);
        evts.push({ type: "riposte", acteur: def.nom, cible: att.nom, montant: riposte.montant, pvCible: att.pv });
      }
      return;
    }
    const d = degatsSort(att, def, sort);
    def.pv = Math.max(0, def.pv - d.montant);
    evts.push({
      type: "coup", acteur: att.nom, cible: def.nom, sort: sort.nom,
      montant: d.montant, critique: d.critique, element: d.element, pvCible: def.pv
    });
  }

  function agir(att, def, sort, evts) {
    engagerRecharge(att, sort);
    if (sort.type === "boost") appliquerBoost(att, sort, evts);
    else assaut(att, def, sort, evts);
  }

  // L'IA n'est pas idiote : elle se renforce quand elle est en danger,
  // et frappe le reste du temps. Sans cela le joueur gagnerait sans réfléchir.
  function choisirSortIA(ia, cible) {
    // L'IA ne triche pas avec les recharges : elle joue avec ce qui est prêt.
    const sorts = ia.sorts.filter((s) => sortPret(ia, s));
    if (!sorts.length) return ia.sorts[0];
    const bas = ia.pv / stat(ia, "vitalite") < .45;
    const boosts = sorts.filter((s) => s.type === "boost");
    const degats = sorts.filter((s) => s.type === "degats");
    if (bas && boosts.length && Math.random() < .55) {
      return boosts[Math.floor(Math.random() * boosts.length)];
    }
    if (Math.random() < .18 && boosts.length) {
      return boosts[Math.floor(Math.random() * boosts.length)];
    }
    return degats[Math.floor(Math.random() * degats.length)] || sorts[0];
  }

  /* ---------- Partie ----------
     Le combat oppose une ÉQUIPE (le joueur, plus ses compagnons) à un
     adversaire. Le solo n'est que le cas d'une équipe d'un seul membre : une
     seule mécanique à maintenir, pas deux.

     L'ordre de passage est fixé par la vitesse, tous combattants confondus.
     `jouer()` déroule les tours jusqu'à ce que ce soit de nouveau au joueur. */

  const vivant = (c) => c.pv > 0;

  function ordreDePassage(equipe, ennemi) {
    return [...equipe, ennemi]
      .map((c) => ({ c, v: stat(c, "vitesse"), a: stat(c, "agilite") }))
      .sort((x, y) => (y.v - x.v) || (y.a - x.a))
      .map((x) => x.c);
  }

  /* Le boss ne frappe pas au hasard : il achève le plus faible. C'est ce qui
     rend l'équipe nécessaire — il faut un personnage capable d'encaisser, et
     accepter que le fragile soit visé.

     Mais pas *toujours* le plus faible : un ciblage parfait effacerait le Mage
     au premier tour de chaque combat, et sa classe deviendrait injouable dans
     les terres de butin. Une fois sur trois, le coup part ailleurs — assez pour
     que le fragile ait une chance, trop peu pour qu'il se croie à l'abri. */
  function cibleDuBoss(equipe) {
    const debout = equipe.filter(vivant);
    if (!debout.length) return null;
    if (debout.length > 1 && Math.random() < .33) {
      return debout[Math.floor(Math.random() * debout.length)];
    }
    // Essayé et mesuré : viser le plus *entamé* (en part de sa vie) plutôt que
    // le plus fragile n'aide pas le Mage et rend les tanks quasi intouchables.
    // On garde donc la règle simple.
    return debout.reduce((pire, c) => (c.pv < pire.pv ? c : pire), debout[0]);
  }

  function ouvrir(equipeOuJoueur, ennemi) {
    const equipe = Array.isArray(equipeOuJoueur) ? equipeOuJoueur : [equipeOuJoueur];
    // Chaque combat repart d'un grimoire entièrement disponible : une recharge
    // ne se traîne pas d'un combat à l'autre.
    equipe.forEach((c) => { c.boosts = {}; c.recharges = {}; });
    ennemi.boosts = {};
    ennemi.recharges = {};

    const ordre = ordreDePassage(equipe, ennemi);
    return {
      equipe, ennemi, joueur: equipe[0],
      ordre, curseur: 0,
      fini: false, victoire: false,
      ouverture: ordre[0].nom
    };
  }

  function agitAutomatiquement(partie, acteur, evts) {
    if (acteur === partie.ennemi) {
      const cible = cibleDuBoss(partie.equipe);
      if (!cible) return;
      const sort = choisirSortIA(acteur, cible);
      agir(acteur, cible, sort, evts);
      if (stat(acteur, "vitesse") >= stat(cible, "vitesse") * SEUIL_REJOUE && vivant(cible)) {
        evts.push({ type: "rejoue", acteur: acteur.nom });
        agir(acteur, cible, choisirSortIA(acteur, cible), evts);
      }
      return;
    }
    // Compagnon : même logique que l'ennemi, mais tourné vers l'adversaire.
    const sort = choisirSortIA(acteur, partie.ennemi);
    agir(acteur, partie.ennemi, sort, evts);
    if (stat(acteur, "vitesse") >= stat(partie.ennemi, "vitesse") * SEUIL_REJOUE && vivant(partie.ennemi)) {
      evts.push({ type: "rejoue", acteur: acteur.nom });
      agir(acteur, partie.ennemi, choisirSortIA(acteur, partie.ennemi), evts);
    }
  }

  function fini(partie, evts) {
    if (!vivant(partie.ennemi)) {
      partie.fini = true; partie.victoire = true;
      evts.push({ type: "fin", victoire: true });
      return true;
    }
    if (!partie.equipe.some(vivant)) {
      partie.fini = true; partie.victoire = false;
      evts.push({ type: "fin", victoire: false });
      return true;
    }
    return false;
  }

  /* Avance le combat. `indexSort` est le sort choisi par le joueur pour SON
     tour ; les autres combattants agissent seuls. On rend la main dès que
     c'est de nouveau au joueur, ou que le combat est terminé. */
  function jouer(partie, indexSort) {
    const evts = [];
    if (partie.fini) return evts;

    let garde = 0;
    while (!partie.fini && garde < 60) {
      garde++;
      const acteur = partie.ordre[partie.curseur % partie.ordre.length];
      partie.curseur++;

      if (!vivant(acteur)) continue;   // un combattant à terre passe son tour

      if (acteur === partie.joueur) {
        const sort = sortJouable(partie.joueur, partie.joueur.sorts[indexSort]);
        agir(partie.joueur, partie.ennemi, sort, evts);
        if (stat(partie.joueur, "vitesse") >= stat(partie.ennemi, "vitesse") * SEUIL_REJOUE && vivant(partie.ennemi)) {
          evts.push({ type: "rejoue", acteur: partie.joueur.nom });
          // Le tour supplémentaire ne contourne pas la recharge : si le sort
          // vient d'être lancé, il faut en trouver un autre.
          agir(partie.joueur, partie.ennemi, sortJouable(partie.joueur, sort), evts);
        }
      } else {
        agitAutomatiquement(partie, acteur, evts);
      }

      vieillirBoosts(acteur, evts);
      refroidir(acteur, evts);
      if (fini(partie, evts)) break;

      // On s'arrête juste avant le prochain tour du joueur : à lui de décider.
      const prochain = partie.ordre[partie.curseur % partie.ordre.length];
      if (prochain === partie.joueur && vivant(partie.joueur)) break;
    }

    return evts;
  }

  return {
    ouvrir, jouer, stat, chanceEsquive, chanceCritique, SEUIL_REJOUE,
    puissance, gainBoost, dureeBoost, resistanceCritique, ordreDePassage,
    sortPret, toursRestants: (c, sort) => (c.recharges && c.recharges[sort.nom]) || 0
  };
})();
