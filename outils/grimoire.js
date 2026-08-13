/* ASKARN — le tableau des héros et de leurs sorts

   Un tableau écrit à la main aurait menti au bout d'une semaine. Celui-ci est
   produit depuis les fichiers du jeu — `classes.js`, `sorts.js`, `elements.js` —
   et l'élément de chaque attaque est CALCULÉ par la règle du jeu, pas recopié.
   Si un coefficient bouge, le tableau bouge avec.

       node outils/grimoire.js          écrit GRIMOIRE.md
       node outils/grimoire.js --voir   l'affiche dans le terminal
*/

"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RACINE = path.join(__dirname, "..");
const ctx = { Math, console, JSON };
vm.createContext(ctx);
vm.runInContext(
  ["js/elements.js", "js/sorts.js", "js/classes.js"]
    .map((f) => fs.readFileSync(path.join(RACINE, f), "utf8")).join("\n") +
  `;globalThis.__t = { CLASSES, ELEMENTS, SORTS, SORTS_APPRIS, NIVEAU_PAR_SORT,
                      SORTS_EN_COMBAT, NIVEAU_MAX, elementDuSort, resumeSort, xpPourNiveau };`, ctx);

const { CLASSES, ELEMENTS, SORTS, SORTS_APPRIS, SORTS_EN_COMBAT, NIVEAU_MAX,
        elementDuSort, resumeSort, xpPourNiveau } = ctx.__t;

const STATS = ["force", "vitalite", "defense", "agilite", "chance", "vitesse", "intelligence", "sagesse"];
const COURT = { force: "For", vitalite: "Vit", defense: "Déf", agilite: "Agi",
                chance: "Cha", vitesse: "Vts", intelligence: "Int", sagesse: "Sag" };

const marque = (cle) => {
  const e = ELEMENTS[cle];
  return e ? `${e.emoji} ${e.nom}` : "—";
};

// Ce que fait un sort, en une cellule : ses parts, sa percée, sa recharge.
function effet(s) {
  if (s.type === "boost") {
    return "renfort " + s.cible.map((c) => COURT[c]).join("+") +
           (s.recharge ? ` · rech. ${s.recharge}` : "");
  }
  const parts = Object.entries(s.degats).map(([st, p]) => `${Math.round(p * 100)}% ${COURT[st]}`).join(" + ");
  return parts +
    (s.perceArmure ? ` · perce ${Math.round(s.perceArmure * 100)}%` : "") +
    (s.recharge ? ` · rech. ${s.recharge}` : "");
}

let out = [];
const L = (t = "") => out.push(t);

L("# ASKARN — les héros et leurs sorts");
L();
L("> Tableau **généré** par `node outils/grimoire.js` depuis les fichiers du jeu.");
L("> Ne pas le modifier à la main : il serait faux au premier changement d'équilibrage.");
L();
L(`Chaque héros connaît **4 sorts au niveau 1**, puis **un de plus tous les ${ctx.__t.NIVEAU_PAR_SORT} niveaux`
  + `** jusqu'au niveau ${NIVEAU_MAX} — soit **20 sorts appris**, **24 en tout**.`);
L(`Il en emporte **${SORTS_EN_COMBAT} au combat**, choisis dans sa fiche.`);
L();
L(`L'élément d'une attaque n'est pas décidé à la main : il se déduit de la`);
L(`caractéristique qui porte le coup (défense/force → terre, agilité/vitesse →`);
L(`vent, chance → électrique, intelligence → feu, sagesse → herbe).`);
L();

/* ---------- Le tableau d'ensemble : une ligne par personnage ---------- */
L("## Vue d'ensemble");
L();
L("| Héros | Rôle | Type | " + STATS.map((s) => COURT[s]).join(" | ") + " | Sorts | Éléments couverts |");
L("|---|---|---|" + STATS.map(() => "---:").join("|") + "|---|---|");

Object.entries(CLASSES).forEach(([cle, c]) => {
  const tous = SORTS[cle].concat(SORTS_APPRIS[cle] || []);
  const els = [...new Set(tous.filter((s) => s.type === "degats")
    .map((s) => elementDuSort(s, c.element)))].map((e) => ELEMENTS[e].emoji).join(" ");
  L(`| **${c.nom}** | ${c.role} | ${marque(c.element)} | `
    + STATS.map((s) => c.base[s]).join(" | ")
    + ` | ${SORTS[cle].length} + ${(SORTS_APPRIS[cle] || []).length} = ${tous.length} | ${els} |`);
});
L();
L("*Les caractéristiques indiquées sont les valeurs de départ moyennes ;*");
L("*chaque personnage les tire dans une fourchette qui lui est propre.*");
L();

/* ---------- Le détail, héros par héros ---------- */
Object.entries(CLASSES).forEach(([cle, c]) => {
  const base = SORTS[cle];
  const appris = SORTS_APPRIS[cle] || [];

  L(`## ${c.nom} — ${c.role} · ${marque(c.element)}`);
  L();
  L(`*${c.titre}.* ${c.resume}`);
  L();
  L("| Caractéristique | " + STATS.map((s) => COURT[s]).join(" | ") + " |");
  L("|---|" + STATS.map(() => "---:").join("|") + "|");
  L("| Départ | " + STATS.map((s) => c.base[s]).join(" | ") + " |");
  L("| Par niveau | " + STATS.map((s) => c.parNiveau[s] || "—").join(" | ") + " |");
  L();
  L("| Niv. | Sort | Type | Élément | Effet |");
  L("|---:|---|---|---|---|");

  base.forEach((s) => {
    L(`| 1 | ${s.nom} | ${s.type === "boost" ? "renfort" : "dégâts"} | `
      + `${s.type === "boost" ? "—" : marque(elementDuSort(s, c.element))} | ${effet(s)} |`);
  });
  appris.forEach((s) => {
    L(`| ${s.niveau} | ${s.nom} | ${s.type === "boost" ? "renfort" : "dégâts"} | `
      + `${s.type === "boost" ? "—" : marque(elementDuSort(s, c.element))} | ${effet(s)} |`);
  });
  L();
});

/* ---------- Le coût de la montée ---------- */
L("## Ce que coûte la montée");
L();
L("| Niveau | XP pour le suivant | XP cumulée |");
L("|---:|---:|---:|");
let cumul = 0;
for (let n = 1; n <= NIVEAU_MAX; n++) {
  const besoin = n < NIVEAU_MAX ? xpPourNiveau(n) : 0;
  if ([1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 99, 100].includes(n)) {
    L(`| ${n} | ${n < NIVEAU_MAX ? besoin.toLocaleString("fr-FR") : "—"} | ${cumul.toLocaleString("fr-FR")} |`);
  }
  cumul += besoin;
}
L();

const texte = out.join("\n") + "\n";
if (process.argv.includes("--voir")) console.log(texte);
else {
  const cible = path.join(RACINE, "GRIMOIRE.md");
  fs.writeFileSync(cible, texte, "utf8");
  const sorts = Object.keys(CLASSES).reduce((n, k) => n + SORTS[k].length + SORTS_APPRIS[k].length, 0);
  console.log(`GRIMOIRE.md écrit — ${Object.keys(CLASSES).length} héros, ${sorts} sorts.`);
}
