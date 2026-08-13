/* ASKARN — cinématiques

   Deux moments méritent qu'on arrête le jeu pour regarder :

   L'ENTRÉE. Une intro doit poser une question, pas résumer le jeu. Celle-ci
   procède par plans : le noir, puis un œil qui s'ouvre, puis les cinq héros
   qui s'allument un par un, puis le titre. On ne montre jamais Asablok en
   entier — on montre son œil, et on laisse le joueur imaginer le reste. Elle
   dure neuf secondes et se passe à tout moment : une cinématique qu'on ne peut
   pas sauter devient une punition dès la deuxième partie.

   LA FORGE. Fabriquer un objet est le seul moment où le butin ramassé pendant
   des heures devient quelque chose. Ça ne peut pas être une ligne de journal :
   les matériaux convergent, l'enclume frappe, l'objet apparaît dans le cadre
   de sa rareté. Deux secondes et demie — assez pour que ça compte, assez court
   pour qu'on le revoie vingt fois sans soupirer.

   Les deux respectent `prefers-reduced-motion` : sans animation, on affiche
   le résultat immédiatement plutôt que de faire semblant. */

const Cinema = (() => {
  "use strict";

  const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const elem = (classe, html) => {
    const e = document.createElement("div");
    e.className = classe;
    if (html) e.innerHTML = html;
    return e;
  };

  /* ---------- L'œil ----------
     Dessiné plutôt qu'écrit en emoji : il doit pouvoir s'ouvrir. La pupille
     est une fente verticale — on comprend « dragon » sans qu'on l'écrive. */
  const OEIL = `
    <svg viewBox="0 0 200 120" class="cine-oeil" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="iris" cx="50%" cy="50%">
          <stop offset="0%" stop-color="#ffd9a0" />
          <stop offset="45%" stop-color="#ff9a5c" />
          <stop offset="100%" stop-color="#7a2408" />
        </radialGradient>
      </defs>
      <path class="oeil-blanc" d="M6 60 Q100 4 194 60 Q100 116 6 60 Z" fill="url(#iris)" />
      <ellipse class="oeil-pupille" cx="100" cy="60" rx="9" ry="42" fill="#100604" />
      <path class="oeil-reflet" d="M64 40 Q86 28 112 32" fill="none" stroke="#fff2d8" stroke-width="4" stroke-linecap="round" opacity=".55" />
      <path class="oeil-paupiere haut" d="M0 60 Q100 4 200 60 L200 0 L0 0 Z" fill="#05070d" />
      <path class="oeil-paupiere bas" d="M0 60 Q100 116 200 60 L200 120 L0 120 Z" fill="#05070d" />
    </svg>`;

  /* ---------- Entrée ---------- */
  function intro(surFin) {
    const voile = document.getElementById("intro");
    if (!voile || !doux) {
      if (voile) voile.remove();
      return surFin();
    }

    const cles = (typeof CLES !== "undefined" && CLES) || Object.keys(CLASSES);
    voile.innerHTML = `
      <div class="cine">
        <div class="cine-plan plan-1">
          <p class="cine-texte">Il y a mille ans, les cinq terres avaient un roi.</p>
        </div>

        <div class="cine-plan plan-2">
          <div class="cine-oeil-cadre">${OEIL}</div>
          <p class="cine-texte">Personne ne l'a vaincu.<br><b>Personne n'a essayé deux fois.</b></p>
        </div>

        <div class="cine-plan plan-3">
          <div class="cine-heros">
            ${cles.map((k, i) => {
              const c = CLASSES[k];
              const el = (typeof ELEMENTS !== "undefined" && ELEMENTS[c.element]) || null;
              return `
                <div class="cine-hero" style="--c:${c.couleur}; --e:${el ? el.couleur : c.couleur}; animation-delay:${180 * i}ms">
                  ${Avatars.pourClasse(k)}
                  <span class="cine-elem">${el ? el.emoji : ""}</span>
                </div>`;
            }).join("")}
          </div>
          <p class="cine-texte">Cinq héros. Cinq éléments. <b>Un seul dragon.</b></p>
        </div>

        <div class="cine-plan plan-4">
          <div class="cine-onde"></div>
          <h1 class="cine-titre">ASKARN</h1>
          <p class="cine-sous">Qui vaincra <b>Asablok</b>, le roi des dragons ?</p>
        </div>
      </div>
      <button type="button" class="intro-skip" id="intro-skip">Passer</button>`;

    // Chaque plan s'affiche à son heure. Le CSS gère l'intérieur du plan ;
    // le script ne s'occupe que de l'enchaînement.
    const plans = [...voile.querySelectorAll(".cine-plan")];
    const tops = [0, 2200, 4600, 7000];
    const minuteries = plans.map((p, i) => setTimeout(() => {
      plans.forEach((x) => x.classList.remove("actif"));
      p.classList.add("actif");
    }, tops[i]));

    const finir = () => {
      minuteries.forEach(clearTimeout);
      clearTimeout(fin);
      voile.classList.add("partie");
      setTimeout(() => { voile.remove(); surFin(); }, 700);
    };
    const fin = setTimeout(finir, 9400);
    voile.querySelector("#intro-skip").addEventListener("click", finir);
    return finir;
  }

  /* ---------- Forge ----------
     `objet` vient de `objets.js`, `materiaux` est la recette consommée : on
     montre ce qu'on a donné autant que ce qu'on reçoit. C'est là que l'échange
     se voit — sans les matériaux qui partent, on ne comprend pas le troc. */
  function forge(objet, materiaux, surFin) {
    const fini = () => { if (surFin) surFin(); };
    const rendu = (typeof PALIERS !== "undefined" && PALIERS[objet.palier]) || { nom: "", couleur: "#fff" };
    const el = (typeof ELEMENTS !== "undefined" && ELEMENTS[objet.element]) || null;

    if (!doux) return fini();

    const voile = elem("forge-voile", `
      <div class="forge-scene" style="--rar:${rendu.couleur}">
        <div class="forge-materiaux">
          ${materiaux.map((m, i) => `
            <span class="forge-mat" style="--a:${(360 / materiaux.length) * i}deg; animation-delay:${i * 90}ms">
              ${m.emoji}<b>×${m.n}</b>
            </span>`).join("")}
        </div>

        <div class="forge-enclume"><span class="forge-choc"></span></div>

        <div class="forge-objet">
          <div class="forge-med">${objet.emoji}</div>
          <h3>${objet.nom}</h3>
          <p class="forge-palier">${rendu.nom}${el ? ` · ${el.emoji} ${el.nom}` : ""} · ${(emplacementParCle(objet.emplacement) || {}).nom || ""}</p>
          <p class="forge-texte">${objet.texte}</p>
          <div class="forge-bonus">
            ${Object.entries(objet.bonus).map(([s, v]) =>
              `<span>+${v} ${(typeof LIB_STAT !== "undefined" && LIB_STAT[s]) || s}</span>`).join("")}
          </div>
        </div>
      </div>`);

    document.body.appendChild(voile);
    // Un clic n'importe où abrège : on ne retient jamais le joueur.
    const partir = () => { voile.classList.add("sortie"); setTimeout(() => { voile.remove(); fini(); }, 320); };
    voile.addEventListener("click", partir);
    setTimeout(partir, 2600);
  }

  return { intro, forge };
})();
