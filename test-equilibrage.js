// Simulation d'équilibrage : aucune classe ne doit être injouable ni intouchable.
// Le combat étant désormais piloté par le joueur, on simule une façon de jouer
// raisonnable — se renforcer quand la vie baisse, frapper le reste du temps —
// pour mesurer ce que vaut une classe entre des mains normales.
// À lancer avec : node test-equilibrage.js
"use strict";
const fs = require("fs");
const vm = require("vm");

// `elements.js` doit être chargé : sans lui le moteur mesure des combats sans
// avantage élémentaire, c'est-à-dire un jeu qui n'existe pas.
const src = ["js/elements.js", "js/sorts.js", "js/classes.js", "js/combat.js", "js/monde.js"]
  .map((f) => fs.readFileSync(f, "utf8")).join("\n");

const ctx = { Math, console, JSON };
vm.createContext(ctx);
// `const X = …` en tête de script ne devient pas une propriété du contexte :
// on réexporte explicitement ce dont le test a besoin.
vm.runInContext(src + `
;globalThis.__jeu = { CLASSES, BESTIAIRE, SORTS, sortsDeCombat, creerPersonnage, creerEnnemi, Combat, monterNiveau,
                      equipeDe, equipeRequise, EQUIPE_MAX };`, ctx);
const { CLASSES, BESTIAIRE, sortsDeCombat, creerPersonnage, creerEnnemi, Combat, monterNiveau,
        equipeDe, equipeRequise } = ctx.__jeu;

const N = 400;
const classes = Object.keys(CLASSES);

// Stratégie du joueur simulé : deux boosts d'ouverture, puis on frappe ;
// on se renforce à nouveau si la vie tombe bas.
function choisirSort(perso, tour) {
  // Le joueur simulé ne lance pas un sort en recharge : il joue avec ce qui
  // est prêt, comme l'interface l'y oblige.
  const pret = perso.sorts.map((s, i) => ({ s, i })).filter((x) => Combat.sortPret(perso, x.s));
  const boosts = pret.filter((x) => x.s.type === "boost");
  const degats = pret.filter((x) => x.s.type === "degats");
  const vieBasse = perso.pv / Combat.stat(perso, "vitalite") < .4;
  if (tour < boosts.length) return boosts[tour].i;
  if (vieBasse && boosts.length && Math.random() < .3) return boosts[0].i;
  if (!degats.length) return pret.length ? pret[0].i : 0;
  // À puissance égale on prend le plus fort disponible : c'est ce que ferait
  // un joueur qui a compris l'intérêt d'un grimoire qui s'étoffe.
  return degats[Math.floor(Math.random() * degats.length)].i;
}

// Un héros monté au niveau voulu, ses points libres répartis comme le ferait
// un joueur normal : dans les forces de sa classe.
function heros(cle, niveau) {
  const p = creerPersonnage(cle);
  for (let k = 1; k < niveau; k++) {
    monterNiveau(p);
    const cles = Object.keys(CLASSES[cle].parNiveau);
    while (p.points > 0) {
      const st = cles[p.points % cles.length];
      p.stats[st] += st === "vitalite" ? 5 : 1;
      p.points--;
    }
  }
  p.pv = p.stats.vitalite;
  // Le héros simulé emporte les mêmes six sorts que le joueur : mesurer avec
  // un grimoire complet mesurerait un jeu auquel personne ne joue.
  p.sorts = sortsDeCombat(p);
  return p;
}

function tauxVictoire(cle, monstre, niveau, compagnons) {
  let v = 0;
  for (let n = 0; n < N; n++) {
    const p = heros(cle, niveau);
    const e = creerEnnemi(monstre, niveau);
    const partie = Combat.ouvrir(equipeDe(p, compagnons || [], niveau), e);
    let tour = 0;
    while (!partie.fini && tour < 120) { Combat.jouer(partie, choisirSort(p, tour)); tour++; }
    if (partie.victoire) v++;
  }
  return Math.round(v / N * 100);
}

[1, 5].forEach((niv) => {
  console.log("\n=== Niveau " + niv + " — taux de victoire (" + N + " combats par duel) ===");
  process.stdout.write("héros".padEnd(10));
  BESTIAIRE.forEach((m) => process.stdout.write(m.nom.slice(0, 11).padEnd(13)));
  console.log();
  classes.forEach((c) => {
    process.stdout.write(CLASSES[c].nom.padEnd(10));
    BESTIAIRE.forEach((m) => process.stdout.write((tauxVictoire(c, m.cle, niv) + "%").padEnd(13)));
    console.log();
  });
});

/* Les quatre boss : ils doivent rester hors de portée en solo, et devenir
   franchissables — sans être une formalité — avec l'équipe qu'ils exigent.
   C'est tout l'intérêt des compagnons : si les deux colonnes se ressemblent,
   l'équipe ne sert à rien et il faut retoucher les boss. */
const BOSS = BESTIAIRE.filter((m) => m.boss);
const NIVEAUX_BOSS = { carapacon: 18, meutier: 20, epseinubul: 24, asablok: 28 };

console.log("\n=== Les boss : seul, puis en équipe (" + N + " combats) ===");
process.stdout.write("boss".padEnd(14) + "niv.".padEnd(6) + "équipe".padEnd(8));
classes.forEach((c) => process.stdout.write((CLASSES[c].nom + " 1v1").padEnd(14)));
classes.forEach((c) => process.stdout.write((CLASSES[c].nom + " équipe").padEnd(16)));
console.log();

BOSS.forEach((m) => {
  const niv = NIVEAUX_BOSS[m.cle];
  const requis = equipeRequise(m.cle);
  process.stdout.write(m.nom.slice(0, 12).padEnd(14) + String(niv).padEnd(6) + String(requis).padEnd(8));
  classes.forEach((c) => process.stdout.write((tauxVictoire(c, m.cle, niv) + "%").padEnd(14)));
  classes.forEach((c) => {
    // L'équipe qu'un joueur composerait : les autres classes, dans l'ordre.
    const alliés = classes.filter((x) => x !== c).slice(0, requis - 1);
    process.stdout.write((tauxVictoire(c, m.cle, niv, alliés) + "%").padEnd(16));
  });
  console.log();
});

// Longueur des combats : ni expédié, ni interminable.
console.log("\n=== Longueur moyenne des combats (tours) ===");
classes.forEach((c) => {
  let tot = 0, n = 0;
  BESTIAIRE.forEach((m) => {
    for (let i = 0; i < 80; i++) {
      const p = creerPersonnage(c), e = creerEnnemi(m.cle, 1);
      const partie = Combat.ouvrir(p, e);
      let tour = 0;
      while (!partie.fini && tour < 120) { Combat.jouer(partie, choisirSort(p, tour)); tour++; }
      tot += tour; n++;
    }
  });
  console.log("  " + CLASSES[c].nom.padEnd(10) + (tot / n).toFixed(1) + " tours");
});
