/* ASKARN — décors des lieux

   Chaque lieu de la carte porte son propre paysage : on doit reconnaître la
   Forêt de Jade ou l'Arène Enflammée sans lire l'étiquette. Le nom d'une zone
   promet quelque chose — le décor doit tenir cette promesse.

   Même parti pris que les avatars : du SVG dessiné à partir de formes simples,
   aucune image à télécharger, net à toutes les tailles, et recolorable. Chaque
   décor tient dans un viewBox 100×60 et se lit aussi bien en vignette (sur la
   carte) qu'en bandeau (en haut d'une région).

   Un décor est purement décoratif : `aria-hidden`, jamais porteur d'information
   que le texte ne donnerait pas déjà. */

const Decors = (() => {
  "use strict";

  // Ciel commun : un dégradé vertical teinté par la couleur du lieu. Les
  // identifiants de dégradé sont uniques par lieu, sinon deux vignettes
  // affichées ensemble se voleraient leur ciel.
  const ciel = (cle, haut, bas) => `
    <defs>
      <linearGradient id="ciel-${cle}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${haut}" />
        <stop offset="100%" stop-color="${bas}" />
      </linearGradient>
    </defs>
    <rect width="100" height="60" fill="url(#ciel-${cle})" />`;

  const SCENES = {

    /* Des fougères hautes comme un homme, une lumière verte, et le bruissement
       permanent de choses qui vous observent. */
    jade: `
      ${ciel("jade", "#16321f", "#0d1f14")}
      <path d="M0 46 q14 -8 26 -2 t24 -4 t26 3 t24 -5 V60 H0 Z" fill="#123a22" />
      <g fill="#1d5c33">
        <path d="M12 48 q-9 -12 -1 -22 q3 12 9 15 q-2 -14 4 -21 q4 10 3 20 q6 -6 10 -14 q1 13 -6 22 Z" />
        <path d="M74 50 q-8 -11 -1 -20 q3 10 8 13 q-2 -12 4 -19 q3 9 2 18 q5 -5 9 -12 q1 11 -5 20 Z" />
      </g>
      <g fill="#2f8a4c" opacity=".9">
        <path d="M44 52 q-7 -10 -1 -18 q3 9 7 12 q-2 -11 3 -17 q3 8 2 16 q5 -4 8 -11 q1 10 -5 18 Z" />
      </g>
      <g stroke="#a8e6b8" stroke-width=".8" opacity=".35">
        <line x1="22" y1="0" x2="14" y2="34" /><line x1="52" y1="0" x2="44" y2="30" />
        <line x1="82" y1="0" x2="74" y2="32" />
      </g>
      <g fill="#d8ffe4" opacity=".85">
        <circle cx="63" cy="30" r="1.6" /><circle cx="68" cy="30" r="1.6" />
      </g>`,

    /* Un mur de pierre sèche que personne n'a vu bâtir, et des galeries
       creusées dessous. */
    rempart: `
      ${ciel("rempart", "#1b2740", "#101725")}
      <rect x="0" y="26" width="100" height="34" fill="#39445e" />
      <g fill="#4a5877" stroke="#222b3d" stroke-width=".6">
        <rect x="2" y="28" width="18" height="7" /><rect x="22" y="28" width="22" height="7" />
        <rect x="46" y="28" width="17" height="7" /><rect x="65" y="28" width="21" height="7" />
        <rect x="88" y="28" width="12" height="7" />
        <rect x="-4" y="37" width="20" height="7" /><rect x="18" y="37" width="19" height="7" />
        <rect x="39" y="37" width="23" height="7" /><rect x="64" y="37" width="18" height="7" />
        <rect x="84" y="37" width="20" height="7" />
      </g>
      <g fill="#2a3348">
        <path d="M22 60 v-9 a7 7 0 0 1 14 0 v9 Z" />
        <path d="M70 60 v-7 a6 6 0 0 1 12 0 v7 Z" />
      </g>
      <g fill="#7fb3d5" opacity=".9">
        <circle cx="27" cy="54" r="1.3" /><circle cx="31" cy="54" r="1.3" />
      </g>
      <rect x="0" y="24" width="100" height="3" fill="#54628a" />`,

    /* Un cirque taillé dans la roche noire, chauffé par en dessous. */
    arene: `
      ${ciel("arene", "#3a1508", "#180803")}
      <ellipse cx="50" cy="58" rx="46" ry="16" fill="#2a1109" />
      <ellipse cx="50" cy="56" rx="36" ry="11" fill="#4d1e0b" />
      <ellipse cx="50" cy="55" rx="27" ry="8" fill="#77300f" />
      <g fill="#1a0a05">
        <path d="M4 44 l6 -18 l7 18 Z" /><path d="M84 44 l7 -20 l7 20 Z" />
        <path d="M20 42 l5 -12 l5 12 Z" /><path d="M70 42 l5 -13 l6 13 Z" />
      </g>
      <g fill="#ff9a5c" opacity=".95">
        <path d="M50 50 q-5 -8 0 -14 q2 5 5 6 q-2 -8 2 -12 q6 8 4 16 q-3 5 -11 4 Z" />
        <path d="M31 52 q-3 -6 0 -10 q2 4 3 5 q-1 -6 2 -8 q4 6 2 11 Z" opacity=".8" />
        <path d="M69 52 q-3 -6 0 -10 q2 4 3 5 q-1 -6 2 -8 q4 6 2 11 Z" opacity=".8" />
      </g>
      <g fill="#ffd9a0" opacity=".5">
        <circle cx="24" cy="20" r="1.2" /><circle cx="62" cy="14" r="1" /><circle cx="80" cy="26" r="1.3" />
      </g>`,

    /* Le clocher sonne encore, mais plus personne ne compte les heures. */
    sifreud: `
      ${ciel("sifreud", "#241d3d", "#12102099")}
      <rect width="100" height="60" fill="#161327" />
      <circle cx="79" cy="14" r="7" fill="#e9e4ff" opacity=".9" />
      <circle cx="76" cy="12" r="6" fill="#161327" />
      <path d="M0 48 h100 V60 H0 Z" fill="#221c3a" />
      <g fill="#2e2750" stroke="#171233" stroke-width=".7">
        <path d="M10 48 v-10 h14 v10 Z" /><path d="M9 38 l8 -7 l8 7 Z" />
        <path d="M70 48 v-9 h13 v9 Z" /><path d="M69 39 l7 -6 l7 6 Z" />
      </g>
      <path d="M40 48 V22 h13 v26 Z" fill="#3a3160" stroke="#171233" stroke-width=".7" />
      <path d="M38 22 l8 -13 l8 13 Z" fill="#4a3f7a" />
      <path d="M46 9 v-5 M43.5 6 h5" stroke="#e9e4ff" stroke-width="1.2" fill="none" />
      <circle cx="46.5" cy="30" r="4" fill="#f0e6a8" />
      <path d="M46.5 30 v-2.6 M46.5 30 l2 1.4" stroke="#161327" stroke-width=".8" />
      <g fill="#f0c46a" opacity=".95">
        <rect x="13" y="41" width="3" height="4" /><rect x="19" y="41" width="3" height="4" />
        <rect x="74" y="42" width="3" height="3.5" />
      </g>`,

    /* Une cité d'apprentis suréquipés qui n'ont jamais appris à perdre. */
    noobs: `
      ${ciel("noobs", "#2a2438", "#14111d")}
      <g fill="#2e2a3f">
        <rect x="4" y="24" width="13" height="36" /><rect x="20" y="16" width="11" height="44" />
        <rect x="34" y="28" width="15" height="32" /><rect x="52" y="12" width="12" height="48" />
        <rect x="67" y="22" width="14" height="38" /><rect x="84" y="30" width="12" height="30" />
      </g>
      <g fill="#f0c46a" opacity=".85">
        <rect x="7" y="28" width="3" height="3" /><rect x="12" y="34" width="3" height="3" />
        <rect x="23" y="21" width="3" height="3" /><rect x="23" y="30" width="3" height="3" />
        <rect x="27" y="39" width="3" height="3" /><rect x="38" y="33" width="3" height="3" />
        <rect x="43" y="41" width="3" height="3" /><rect x="55" y="17" width="3" height="3" />
        <rect x="59" y="25" width="3" height="3" /><rect x="55" y="34" width="3" height="3" />
        <rect x="70" y="27" width="3" height="3" /><rect x="75" y="36" width="3" height="3" />
        <rect x="87" y="35" width="3" height="3" />
      </g>
      <g stroke="#9fb4ff" stroke-width="1" opacity=".55" fill="none">
        <path d="M20 16 l6 -6 l5 6" /><path d="M52 12 l6 -7 l6 7" />
      </g>
      <path d="M0 56 h100" stroke="#3d3752" stroke-width="4" />`,

    /* Un champ de carapaces empilées depuis des siècles. */
    cuicuirasse: `
      ${ciel("cuicuirasse", "#1a2338", "#0d1220")}
      <path d="M0 40 q16 -6 30 0 t30 -2 t40 4 V60 H0 Z" fill="#243154" />
      <g fill="#3a4c7d" stroke="#141c30" stroke-width=".7">
        <path d="M10 52 a12 8 0 0 1 24 0 Z" /><path d="M40 56 a10 7 0 0 1 20 0 Z" />
        <path d="M64 50 a13 9 0 0 1 26 0 Z" /><path d="M28 42 a9 6 0 0 1 18 0 Z" />
        <path d="M56 38 a8 5 0 0 1 16 0 Z" />
      </g>
      <g stroke="#9fb4ff" stroke-width=".6" opacity=".55" fill="none">
        <path d="M16 52 a6 4 0 0 1 12 0" /><path d="M46 56 a5 3 0 0 1 10 0" />
        <path d="M71 50 a6 4 0 0 1 12 0" /><path d="M22 42 v-4 M60 38 v-3" />
      </g>
      <circle cx="82" cy="16" r="6" fill="#9fb4ff" opacity=".22" />`,

    /* Des bois clairs où l'on est toujours le gibier de quelqu'un. */
    normand: `
      ${ciel("normand", "#1d2b1c", "#101a10")}
      <path d="M0 46 h100 V60 H0 Z" fill="#1a2c1a" />
      <g stroke="#3c5c38" stroke-width="3" stroke-linecap="round">
        <line x1="14" y1="46" x2="14" y2="16" /><line x1="38" y1="48" x2="38" y2="10" />
        <line x1="63" y1="46" x2="63" y2="18" /><line x1="86" y1="48" x2="86" y2="12" />
      </g>
      <g fill="#8fd694" opacity=".55">
        <ellipse cx="14" cy="14" rx="9" ry="6" /><ellipse cx="38" cy="9" rx="11" ry="7" />
        <ellipse cx="63" cy="16" rx="9" ry="6" /><ellipse cx="86" cy="11" rx="10" ry="6" />
      </g>
      <g stroke="#e6e9f5" stroke-width="1" opacity=".9">
        <path d="M22 40 l14 -8 M32 32 l4 0 M36 32 l0 4" fill="none" />
        <path d="M52 44 l14 -8 M62 36 l4 0 M66 36 l0 4" fill="none" />
      </g>
      <g fill="#ffe08a" opacity=".9">
        <circle cx="74" cy="40" r="1.4" /><circle cx="79" cy="40" r="1.4" />
      </g>`,

    /* Une île qui n'apparaît sur aucune carte deux fois au même endroit. */
    epseinubul: `
      ${ciel("epseinubul", "#2b1740", "#120a1e")}
      <path d="M0 44 q12 4 25 0 t25 0 t25 0 t25 0 V60 H0 Z" fill="#2a1a44" opacity=".9" />
      <path d="M18 46 q10 -3 22 0 q-4 6 -11 6 t-11 -6 Z" fill="#3d2560" />
      <path d="M26 46 l12 -22 l14 22 Z" fill="#4a2d73" />
      <path d="M38 24 l4 -7 l5 7 Z" fill="#c58fff" />
      <path d="M38 24 q3 6 -1 12 q6 -2 9 -10 Z" fill="#ff9a5c" opacity=".85" />
      <ellipse cx="72" cy="26" rx="14" ry="9" fill="#3d2560" opacity=".7" />
      <ellipse cx="72" cy="26" rx="9" ry="5.5" fill="#c58fff" opacity=".85" />
      <circle cx="72" cy="26" r="3" fill="#160c22" />
      <circle cx="73.4" cy="24.6" r="1" fill="#f2e6ff" />
      <g stroke="#c58fff" stroke-width=".7" opacity=".5" fill="none">
        <path d="M8 20 q6 -6 12 0 t12 0" /><path d="M60 46 q6 -5 12 0 t12 0" />
      </g>`,

    /* Un horizon sans fin, sans arbre, sans abri. On y voit venir Asablok des
       heures à l'avance, et cela ne sert à rien. */
    plaines: `
      ${ciel("plaines", "#3d1c1c", "#1a0e10")}
      <circle cx="50" cy="34" r="11" fill="#ff7a6e" opacity=".25" />
      <path d="M0 42 q25 -5 50 0 t50 0 V60 H0 Z" fill="#2b1618" />
      <path d="M0 50 q25 -4 50 0 t50 0 V60 H0 Z" fill="#3a1d1e" />
      <g stroke="#5a2d2c" stroke-width=".8" opacity=".8">
        <path d="M0 46 h100 M0 54 h100" />
      </g>
      <g fill="#160c0d">
        <path d="M50 30 q8 -6 15 -3 q-5 2 -6 5 q7 -1 11 3 q-6 0 -9 3 q5 3 5 8
                 q-5 -5 -11 -5 q-7 0 -12 5 q1 -6 4 -9 q-6 -2 -12 0 q5 -4 11 -4
                 q-3 -3 -8 -4 q7 -2 12 1 Z" />
      </g>
      <g fill="#ffb36e" opacity=".9">
        <circle cx="57" cy="29" r="1.1" />
      </g>`
  };

  /* Une vignette : le décor seul, dans un cadre qui laisse voir la couleur du
     lieu. `taille` sert uniquement de classe CSS. */
  function pour(cle, taille) {
    const scene = SCENES[cle];
    if (!scene) return "";
    return `<svg class="decor decor-${taille || "vignette"}" viewBox="0 0 100 60"
                 preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"
                 aria-hidden="true">${scene}</svg>`;
  }

  const connu = (cle) => Boolean(SCENES[cle]);

  return { pour, connu };
})();
