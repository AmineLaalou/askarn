/* ASKARN — les cinq héros, dessinés

   Les silhouettes d'origine étaient cinq fois le même bonhomme avec un
   accessoire collé à côté. On ne reconnaissait pas un héros : on lisait une
   étiquette. Ici, chacun est construit à part, autour de son élément.

   Trois règles tenues pour les cinq :

   1. LA SILHOUETTE D'ABORD. On doit reconnaître le personnage réduit à 34 px,
      dans le sélecteur de compagnons, en noir sur noir. C'est la découpe qui
      identifie — le colosse est un bloc, l'assassin une lame penchée, le mage
      un triangle, le tireur un arc, le chevalier une croix.

   2. L'ÉLÉMENT EST DANS LE CORPS, pas posé dessus. Les braises d'Abdi sortent
      de sa robe, la mousse d'Amaron pousse dans ses fissures, les feuilles de
      Rigel naissent de sa lame. Un élément qu'on peut détacher du personnage
      n'est qu'un autocollant.

   3. TROIS PLANS. Une aura derrière (l'élément qui déborde), le corps, puis
      des particules devant. C'est ce qui donne de la profondeur à un dessin
      qui n'a ni ombre ni perspective.

   Chaque personnage porte des classes CSS (`av-<classe>`, `part`) : le
   mouvement — braises qui montent, feuilles qui tombent, arcs électriques —
   vit dans la feuille de style, pas ici.

   Aucune image, aucun fichier à télécharger : tout est vectoriel, net à
   n'importe quelle taille, et se recolore sans retoucher un asset. */

const Avatars = (() => {
  "use strict";

  /* Les dégradés portent un identifiant unique par classe. Deux avatars
     affichés côte à côte — l'écran de choix, l'équipe, l'intro — se voleraient
     sinon leurs couleurs. */
  const defs = (cle, haut, bas, aura) => `
    <defs>
      <linearGradient id="g-${cle}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${haut}" />
        <stop offset="100%" stop-color="${bas}" />
      </linearGradient>
      <radialGradient id="a-${cle}" cx="50%" cy="50%">
        <stop offset="0%" stop-color="${aura}" stop-opacity=".55" />
        <stop offset="70%" stop-color="${aura}" stop-opacity=".08" />
        <stop offset="100%" stop-color="${aura}" stop-opacity="0" />
      </radialGradient>
    </defs>`;

  const socle = (aura) => `
    <ellipse cx="50" cy="113" rx="27" ry="6" fill="rgba(0,0,0,.45)" />
    <ellipse cx="50" cy="113" rx="21" ry="4" fill="${aura}" opacity=".35" />`;

  const cadre = (cle, corps) => `
    <svg viewBox="0 0 100 124" xmlns="http://www.w3.org/2000/svg"
         class="avatar av-${cle}" role="img">${corps}</svg>`;

  /* ---------- RIGEL — Chevalier, Herbe ----------
     Une croix : la lame verticale, les épaulières horizontales. Son armure est
     du fer clair envahi de vert — il garde une terre vivante, et la terre le
     lui rend. Les feuilles ne sont pas un décor : elles poussent de la lame. */
  const rigel = () => `
    ${defs("rigel", "#f0dfae", "#b99a4f", "#8fd694")}
    <circle cx="50" cy="58" r="46" fill="url(#a-rigel)" class="av-aura" />
    ${socle("#8fd694")}

    <!-- cape, drapée derrière -->
    <path d="M32 44 q-11 26 -7 52 q13 -7 25 -7 q12 0 25 7 q4 -26 -7 -52 z"
          fill="#2f6b45" opacity=".9" />
    <path d="M50 46 v50" stroke="#1d4a2e" stroke-width="1.2" opacity=".7" />

    <!-- jambes et grèves -->
    <path d="M42 78 h7 v26 h-9 z" fill="url(#g-rigel)" />
    <path d="M51 78 h7 l2 26 h-9 z" fill="url(#g-rigel)" />
    <rect x="39" y="102" width="12" height="6" rx="2" fill="#6a5a34" />
    <rect x="50" y="102" width="12" height="6" rx="2" fill="#6a5a34" />

    <!-- plastron : deux plaques et un tabard vert -->
    <path d="M34 44 h32 a7 7 0 0 1 7 7 v20 a7 7 0 0 1 -7 7 h-32 a7 7 0 0 1 -7 -7 v-20 a7 7 0 0 1 7 -7 z"
          fill="url(#g-rigel)" />
    <path d="M43 44 h14 v34 l-7 6 l-7 -6 z" fill="#3d8a56" />
    <path d="M50 52 l4 6 l-4 6 l-4 -6 z" fill="#d9f2e0" opacity=".9" />
    <path d="M27 50 q23 6 46 0" fill="none" stroke="#7a6634" stroke-width="1.4" opacity=".8" />

    <!-- épaulières, feuillues -->
    <path d="M24 46 q4 -10 13 -8 q-2 8 -3 14 z" fill="#cbb173" />
    <path d="M76 46 q-4 -10 -13 -8 q2 8 3 14 z" fill="#cbb173" />
    <path d="M26 42 q-6 -5 -3 -10 q7 2 8 9 z" fill="#4f9c66" />

    <!-- heaume à visière ouverte -->
    <path d="M38 20 h24 a6 6 0 0 1 6 6 v10 a18 18 0 0 1 -36 0 v-10 a6 6 0 0 1 6 -6 z" fill="url(#g-rigel)" />
    <path d="M38 30 h24 v6 h-24 z" fill="#151a2a" />
    <circle cx="44" cy="33" r="1.6" fill="#b6f0c6" class="av-oeil" />
    <circle cx="56" cy="33" r="1.6" fill="#b6f0c6" class="av-oeil" />
    <path d="M50 14 q-5 4 -4 9 q4 -3 8 0 q1 -5 -4 -9 z" fill="#4f9c66" />

    <!-- épée longue, tenue droite : le trait vertical de la silhouette -->
    <line x1="80" y1="26" x2="80" y2="92" stroke="#e9edf7" stroke-width="4.5" stroke-linecap="round" />
    <line x1="80" y1="26" x2="80" y2="92" stroke="#ffffff" stroke-width="1.2" opacity=".6" />
    <line x1="71" y1="46" x2="89" y2="46" stroke="#cbb173" stroke-width="4" stroke-linecap="round" />
    <circle cx="80" cy="96" r="3.4" fill="#cbb173" />
    <path d="M80 34 q6 -3 8 -9 q-8 0 -8 6 z" fill="#5fb87a" class="part p1" />
    <path d="M80 58 q-7 -2 -9 -8 q8 -1 9 5 z" fill="#4f9c66" class="part p2" />

    <!-- feuilles qui tombent -->
    <path d="M22 66 q5 -3 7 -8 q-7 0 -7 5 z" fill="#8fd694" class="part feuille f1" />
    <path d="M70 74 q5 -3 7 -8 q-7 0 -7 5 z" fill="#6cc384" class="part feuille f2" />
    <path d="M32 88 q5 -3 7 -8 q-7 0 -7 5 z" fill="#a7e3ae" class="part feuille f3" />`;

  /* ---------- AMARON — Tank, Terre ----------
     Un bloc. Presque pas de cou, des épaules plus larges que hautes, un
     bouclier-tour qui mange le tiers du dessin. Sa peau de pierre est fendue,
     et de la lumière chaude sort des fissures : ce qui l'a fendu ne l'a pas
     éteint. De la mousse pousse dans les creux — il est là depuis longtemps. */
  const amaron = () => `
    ${defs("amaron", "#a9bdd6", "#5b7a9c", "#c9a97e")}
    <circle cx="50" cy="60" r="47" fill="url(#a-amaron)" class="av-aura" />
    ${socle("#c9a97e")}

    <!-- jambes massives -->
    <path d="M38 80 h11 v26 h-13 z" fill="#5c7a9c" />
    <path d="M51 80 h11 l2 26 h-13 z" fill="#5c7a9c" />
    <rect x="34" y="103" width="17" height="7" rx="2" fill="#3f4a63" />
    <rect x="49" y="103" width="17" height="7" rx="2" fill="#3f4a63" />

    <!-- torse : un rectangle large, volontairement trapu -->
    <path d="M28 42 h44 a8 8 0 0 1 8 8 v24 a8 8 0 0 1 -8 8 h-44 a8 8 0 0 1 -8 -8 v-24 a8 8 0 0 1 8 -8 z"
          fill="url(#g-amaron)" />
    <!-- fissures, avec la lueur dedans -->
    <path d="M34 46 l6 12 l-4 10 l7 8" fill="none" stroke="#e8a24d" stroke-width="1.6" class="av-faille" />
    <path d="M64 44 l-5 14 l6 8" fill="none" stroke="#e8a24d" stroke-width="1.3" class="av-faille" />
    <path d="M46 62 h12" stroke="#39445e" stroke-width="2" opacity=".5" />

    <!-- mousse dans les creux : il ne bouge pas depuis longtemps -->
    <path d="M28 70 q6 -4 12 -1 q-5 4 -12 3 z" fill="#5f8a5a" opacity=".85" />
    <path d="M62 44 q7 -3 11 1 q-6 3 -11 1 z" fill="#5f8a5a" opacity=".7" />

    <!-- heaume à cornes, presque posé sur les épaules -->
    <path d="M38 16 h24 a7 7 0 0 1 7 7 v9 a19 19 0 0 1 -38 0 v-9 a7 7 0 0 1 7 -7 z" fill="url(#g-amaron)" />
    <path d="M31 20 q-10 -6 -13 -16 q13 2 17 12 z" fill="#cdd8e8" />
    <path d="M69 20 q10 -6 13 -16 q-13 2 -17 12 z" fill="#cdd8e8" />
    <rect x="36" y="28" width="28" height="6" rx="2" fill="#131a2a" />
    <circle cx="43" cy="31" r="1.7" fill="#ffcf8a" class="av-oeil" />
    <circle cx="57" cy="31" r="1.7" fill="#ffcf8a" class="av-oeil" />

    <!-- bouclier-tour : le tiers gauche du dessin -->
    <path d="M8 40 h26 v34 a13 13 0 0 1 -13 13 a13 13 0 0 1 -13 -13 z" fill="#8ea7c6" stroke="#2b3448" stroke-width="2" />
    <path d="M21 42 v42" stroke="#5f7a9c" stroke-width="2" opacity=".7" />
    <circle cx="21" cy="56" r="5" fill="#c9a97e" />
    <path d="M12 66 q9 -4 18 0" fill="none" stroke="#c9a97e" stroke-width="1.6" opacity=".8" />

    <!-- éclats de pierre en suspension -->
    <rect x="80" y="60" width="5" height="5" rx="1" fill="#c9a97e" class="part caillou c1" />
    <rect x="74" y="82" width="4" height="4" rx="1" fill="#a98d68" class="part caillou c2" />
    <rect x="86" y="76" width="3" height="3" rx="1" fill="#d9bd95" class="part caillou c3" />`;

  /* ---------- SAKA — Tireur, Vent ----------
     Tout en diagonales : l'arc, l'écharpe, la jambe avancée. Rien ne pèse.
     Le vent n'est pas derrière lui, il le traverse — l'écharpe et les plumes
     partent dans le même sens, et la corde est déjà tendue. */
  const saka = () => `
    ${defs("saka", "#cfe8cf", "#6fae7a", "#cfe4f5")}
    <circle cx="50" cy="58" r="45" fill="url(#a-saka)" class="av-aura" />
    ${socle("#cfe4f5")}

    <!-- jambes en appui, une avancée -->
    <path d="M40 78 l-5 28 h9 l4 -28 z" fill="#4f7a58" />
    <path d="M53 78 l6 26 h8 l-6 -26 z" fill="#5c8a64" />
    <rect x="31" y="104" width="14" height="6" rx="2" fill="#3a4a3c" />
    <rect x="57" y="102" width="14" height="6" rx="2" fill="#3a4a3c" />

    <!-- torse léger, sanglé -->
    <path d="M37 42 h26 a6 6 0 0 1 6 6 v22 a6 6 0 0 1 -6 6 h-26 a6 6 0 0 1 -6 -6 v-22 a6 6 0 0 1 6 -6 z"
          fill="url(#g-saka)" />
    <path d="M37 46 l26 26" stroke="#3f6b4a" stroke-width="4" opacity=".85" />
    <path d="M60 68 l8 4 l-2 6 l-8 -4 z" fill="#4a6b52" />

    <!-- écharpe emportée par le vent : la diagonale qui signe la silhouette -->
    <path d="M62 44 q16 4 26 -4 q-6 12 -20 12 q10 4 18 -1 q-9 10 -24 4 z"
          fill="#dff0e2" opacity=".9" class="av-echarpe" />

    <!-- capuche ouverte et visage -->
    <path d="M36 24 q14 -12 28 0 q3 12 -3 18 q-11 6 -22 0 q-6 -6 -3 -18 z" fill="#57895f" />
    <path d="M40 30 q10 -6 20 0 q1 8 -3 11 q-7 4 -14 0 q-4 -3 -3 -11 z" fill="#e8d9b8" />
    <circle cx="45" cy="34" r="1.6" fill="#1c2a1e" class="av-oeil" />
    <circle cx="55" cy="34" r="1.6" fill="#1c2a1e" class="av-oeil" />
    <path d="M36 26 q-8 2 -10 8 q7 0 11 -4 z" fill="#cfe4f5" opacity=".7" />

    <!-- l'arc, tendu, sur toute la hauteur -->
    <path d="M22 22 q-16 34 0 76" fill="none" stroke="#c2a06a" stroke-width="4" stroke-linecap="round" />
    <path d="M22 22 q-16 34 0 76" fill="none" stroke="#e5cf9d" stroke-width="1.2" opacity=".7" />
    <line x1="22" y1="24" x2="22" y2="96" stroke="#f4f8ff" stroke-width="1.3" />
    <line x1="22" y1="60" x2="42" y2="60" stroke="#e5cf9d" stroke-width="2.6" stroke-linecap="round" />
    <path d="M42 57 l6 3 l-6 3 z" fill="#f4f8ff" />

    <!-- carquois et plumes -->
    <path d="M66 52 l10 26 l-7 3 l-10 -26 z" fill="#4a6b52" />
    <path d="M70 50 l3 -8 M74 51 l4 -7 M66 49 l1 -8" stroke="#dff0e2" stroke-width="1.8" stroke-linecap="round" />

    <!-- bourrasques -->
    <path d="M74 34 q12 -3 18 2" fill="none" stroke="#cfe4f5" stroke-width="1.6" stroke-linecap="round" class="part souffle s1" />
    <path d="M78 44 q10 -2 15 1" fill="none" stroke="#e6f2ff" stroke-width="1.3" stroke-linecap="round" class="part souffle s2" />
    <path d="M12 78 q-8 -2 -10 2" fill="none" stroke="#cfe4f5" stroke-width="1.4" stroke-linecap="round" class="part souffle s3" />`;

  /* ---------- ABDI — Mage, Feu ----------
     Un triangle : le chapeau pointu au sommet, la robe qui s'évase. Aucune
     armure — c'est le personnage le plus fragile du jeu et ça doit se voir.
     Le feu ne l'entoure pas : il monte de l'intérieur de sa robe, comme si
     quelque chose brûlait dessous depuis longtemps. */
  const abdi = () => `
    ${defs("abdi", "#d9c2f0", "#7d5aa8", "#ff9a5c")}
    <circle cx="50" cy="58" r="47" fill="url(#a-abdi)" class="av-aura" />
    ${socle("#ff9a5c")}

    <!-- robe évasée, ourlet de braise -->
    <path d="M40 46 h20 l14 60 q-24 8 -48 0 z" fill="url(#g-abdi)" />
    <path d="M28 100 q22 7 44 0 l2 6 q-24 8 -48 0 z" fill="#ff9a5c" opacity=".55" class="av-ourlet" />
    <path d="M50 50 v54" stroke="#5d3f80" stroke-width="1.4" opacity=".8" />
    <path d="M42 66 q8 6 16 0 M40 80 q10 7 20 0" fill="none" stroke="#e8a24d" stroke-width="1.2" opacity=".75" />

    <!-- buste et col -->
    <path d="M40 42 h20 a5 5 0 0 1 5 5 v8 h-30 v-8 a5 5 0 0 1 5 -5 z" fill="#6b4a94" />
    <path d="M44 42 l6 10 l6 -10 z" fill="#ffcf8a" />

    <!-- visage dans l'ombre du chapeau -->
    <circle cx="50" cy="30" r="11" fill="#e8d0b6" />
    <path d="M39 28 q11 -7 22 0 q0 -9 -11 -9 q-11 0 -11 9 z" fill="#3a2a52" />
    <circle cx="46" cy="31" r="1.7" fill="#ff7a3c" class="av-oeil" />
    <circle cx="54" cy="31" r="1.7" fill="#ff7a3c" class="av-oeil" />

    <!-- chapeau pointu, cassé vers l'avant -->
    <path d="M30 22 q20 -8 40 0 q-6 6 -20 6 q-14 0 -20 -6 z" fill="#5d3f80" />
    <path d="M50 22 q-4 -18 4 -22 q10 8 8 20 q-6 3 -12 2 z" fill="#6b4a94" />
    <circle cx="59" cy="3" r="3.4" fill="#ff9a5c" class="av-gemme" />

    <!-- bâton à gemme : la verticale qui équilibre le triangle -->
    <line x1="78" y1="30" x2="78" y2="104" stroke="#7a5a3a" stroke-width="4" stroke-linecap="round" />
    <path d="M72 32 q6 -8 12 0 q-6 5 -12 0 z" fill="#5d3f80" />
    <circle cx="78" cy="24" r="8" fill="#ff9a5c" class="av-gemme" />
    <circle cx="78" cy="24" r="8" fill="none" stroke="#ffe3b8" stroke-width="1.4" />
    <circle cx="78" cy="24" r="3" fill="#fff2d8" />

    <!-- braises qui montent -->
    <circle cx="30" cy="86" r="2.4" fill="#ff9a5c" class="part braise b1" />
    <circle cx="70" cy="92" r="2" fill="#ffcf8a" class="part braise b2" />
    <circle cx="38" cy="72" r="1.7" fill="#ff7a3c" class="part braise b3" />
    <circle cx="64" cy="78" r="2.2" fill="#ff9a5c" class="part braise b4" />`;

  /* ---------- FLASK — Assassin, Électrique ----------
     Penché. C'est le seul héros qui n'est pas d'aplomb : tout le corps est en
     appui vers l'avant, prêt à partir. Il n'a presque pas de couleur — une
     capuche, deux lames, et des arcs bleus qui courent sur lui. Le regard est
     la seule chose lumineuse : on le voit avant de le voir. */
  const flask = () => `
    ${defs("flask", "#4a4f6b", "#23263a", "#ffe08a")}
    <circle cx="50" cy="58" r="44" fill="url(#a-flask)" class="av-aura" />
    ${socle("#ffe08a")}

    <!-- jambes fléchies, appui avant -->
    <path d="M42 76 l-8 30 h9 l10 -30 z" fill="#2b2f47" />
    <path d="M54 76 l10 24 l7 -3 l-10 -23 z" fill="#343a56" />
    <rect x="30" y="104" width="15" height="6" rx="2" fill="#171a2a" />
    <rect x="61" y="97" width="14" height="6" rx="2" transform="rotate(22 68 100)" fill="#171a2a" />

    <!-- buste incliné -->
    <path d="M36 40 h26 a6 6 0 0 1 6 6 l-3 24 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 l-3 -24 a6 6 0 0 1 6 -6 z"
          fill="url(#g-flask)" />
    <path d="M38 48 l26 8" stroke="#171a2a" stroke-width="3.5" opacity=".9" />
    <path d="M44 62 h14 l-2 6 h-10 z" fill="#171a2a" />

    <!-- capuche profonde, visage effacé -->
    <path d="M34 20 q16 -12 32 0 q6 14 -2 22 q-14 8 -28 0 q-8 -8 -2 -22 z" fill="#2b2f47" />
    <path d="M40 28 q10 -5 20 0 q2 9 -4 13 q-6 3 -12 0 q-6 -4 -4 -13 z" fill="#0d0f18" />
    <circle cx="45" cy="34" r="2" fill="#ffe08a" class="av-oeil" />
    <circle cx="56" cy="34" r="2" fill="#ffe08a" class="av-oeil" />
    <path d="M66 22 q10 4 12 12 q-9 -3 -13 -7 z" fill="#343a56" />

    <!-- deux dagues, tenues en prise inversée -->
    <path d="M22 54 l-10 24 l4 2 l11 -24 z" fill="#e9edf7" />
    <path d="M22 54 l-3 -1 l-10 24 l3 1 z" fill="#ffffff" opacity=".55" />
    <rect x="20" y="48" width="9" height="6" rx="2" transform="rotate(24 24 51)" fill="#5b4a2e" />
    <path d="M78 54 l10 24 l-4 2 l-11 -24 z" fill="#e9edf7" />
    <rect x="71" y="48" width="9" height="6" rx="2" transform="rotate(-24 76 51)" fill="#5b4a2e" />

    <!-- arcs électriques qui courent sur lui -->
    <path d="M30 60 l6 -4 l-3 8 l7 -3" fill="none" stroke="#ffe08a" stroke-width="1.7"
          stroke-linecap="round" class="part arc a1" />
    <path d="M62 46 l7 -3 l-4 7 l8 -2" fill="none" stroke="#fff2c4" stroke-width="1.5"
          stroke-linecap="round" class="part arc a2" />
    <path d="M40 86 l5 -4 l-2 7 l6 -2" fill="none" stroke="#ffe08a" stroke-width="1.4"
          stroke-linecap="round" class="part arc a3" />`;

  const DESSINS = { rigel, amaron, saka, abdi, flask };

  function pourClasse(cle) {
    const dessin = DESSINS[cle];
    if (!dessin) return "";
    return cadre(cle, dessin());
  }

  // Les monstres restent des pictogrammes : le contraste avec les héros
  // dessinés aide à distinguer d'un coup d'œil qui est qui dans l'arène.
  function pourMonstre(monstre) {
    const e = (typeof ELEMENTS !== "undefined" && ELEMENTS[monstre.element]) || null;
    return `<div class="monstre-emoji"${e ? ` style="--e:${e.couleur}"` : ""}>${monstre.emoji}</div>`;
  }

  return { pourClasse, pourMonstre };
})();
