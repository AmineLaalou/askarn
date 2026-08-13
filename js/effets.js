/* ASKARN — animations de sorts

   Chaque sort a sa signature visuelle : on doit reconnaître ce qui vient d'être
   lancé sans lire le journal. Tout est fait en DOM + CSS (aucune image, aucune
   dépendance) et se nettoie tout seul à la fin de l'animation.

   Un sort n'est pas une seule forme mais un enchaînement, comme un vrai coup :

     départ    le lanceur s'illumine — on sait QUI agit avant de voir quoi
     trajet    le projectile part, en laissant une traînée
     impact    l'éclat sur la cible, ses éclats projetés, et l'onde de choc

   Les trois couches sont indépendantes : un renforcement n'a que le départ, un
   trait a les trois. C'est ce qui fait la différence entre « une icône qui
   clignote » et un coup qu'on sent passer. */

const Effets = (() => {
  "use strict";

  const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Signature de chaque sort : forme, couleur, sens. Les sorts non listés
  // retombent sur un impact générique — aucun sort ne reste sans retour visuel.
  const SIGNATURES = {
    // Amaron
    "Rempart": { genre: "aura", couleur: "#7fb3d5", symbole: "🛡️" },
    "Cri de guerre": { genre: "onde", couleur: "#e2c275", symbole: "💢" },
    "Écrasement": { genre: "impact", couleur: "#e2c275", symbole: "💥" },
    "Choc de bouclier": { genre: "charge", couleur: "#7fb3d5", symbole: "🛡️" },
    // Saka
    "Visée": { genre: "aura", couleur: "#8fd694", symbole: "🎯" },
    "Souffle du guetteur": { genre: "aura", couleur: "#8fd694", symbole: "🌬️" },
    "Flèche perforante": { genre: "trait", couleur: "#8fd694", symbole: "➶" },
    "Salve": { genre: "salve", couleur: "#8fd694", symbole: "➶" },
    // Abdi
    "Focus arcanique": { genre: "aura", couleur: "#b39ddb", symbole: "✦" },
    "Barrière runique": { genre: "aura", couleur: "#b39ddb", symbole: "🔮" },
    "Trait du vide": { genre: "rayon", couleur: "#b39ddb", symbole: "" },
    "Nova": { genre: "nova", couleur: "#b39ddb", symbole: "" },
    // Flask
    "Ruée": { genre: "aura", couleur: "#ef9a9a", symbole: "💨" },
    "Invisibilité": { genre: "voile", couleur: "#ef9a9a", symbole: "" },
    "Tranchement": { genre: "entaille", couleur: "#ef9a9a", symbole: "" },
    "Frappe éclair": { genre: "eclair", couleur: "#ffe08a", symbole: "⚡" },
    // Rigel
    "Serment": { genre: "aura", couleur: "#e2c275", symbole: "⚔" },
    "Garde haute": { genre: "aura", couleur: "#e2c275", symbole: "🛡️" },
    "Taillade": { genre: "entaille", couleur: "#e6e9f5", symbole: "" },
    "Estoc": { genre: "trait", couleur: "#e6e9f5", symbole: "➶" },

    // Les sorts appris en montant de niveau : plus voyants que ceux du départ,
    // pour que le palier se voie à l'écran et pas seulement dans le journal.
    "Riposte d'acier": { genre: "charge", couleur: "#7fb3d5", symbole: "🛡️" },
    "Muraille": { genre: "aura", couleur: "#7fb3d5", symbole: "🧱" },
    "Séisme": { genre: "onde", couleur: "#b0a48c", symbole: "💥" },
    "Dernier rempart": { genre: "nova", couleur: "#7fb3d5", symbole: "🛡️" },
    "Tir en cloche": { genre: "trait", couleur: "#8fd694", symbole: "➶" },
    "Œil du faucon": { genre: "aura", couleur: "#8fd694", symbole: "🦅" },
    "Flèche de sang": { genre: "trait", couleur: "#ef7a7a", symbole: "➶" },
    "Pluie de traits": { genre: "salve", couleur: "#8fd694", symbole: "➶" },
    "Éclat runique": { genre: "rayon", couleur: "#b39ddb", symbole: "" },
    "Transe": { genre: "aura", couleur: "#b39ddb", symbole: "✦" },
    "Faille": { genre: "entaille", couleur: "#c58fff", symbole: "" },
    "Effondrement": { genre: "nova", couleur: "#c58fff", symbole: "" },
    "Coup bas": { genre: "entaille", couleur: "#ef9a9a", symbole: "" },
    "Danse des ombres": { genre: "voile", couleur: "#ef9a9a", symbole: "" },
    "Saignée": { genre: "entaille", couleur: "#ef7a7a", symbole: "" },
    "Exécution": { genre: "eclair", couleur: "#ef7a7a", symbole: "🗡️" },
    "Bouclier levé": { genre: "charge", couleur: "#e2c275", symbole: "🛡️" },
    "Bannière": { genre: "aura", couleur: "#e2c275", symbole: "🚩" },
    "Charge d'Aubefer": { genre: "charge", couleur: "#e2c275", symbole: "⚔" },
    "Jugement": { genre: "nova", couleur: "#ffe08a", symbole: "⚔" },

    // Boss
    "Dard sculpté": { genre: "trait", couleur: "#9fb4ff", symbole: "➶" },
    "Repli d'écailles": { genre: "aura", couleur: "#9fb4ff", symbole: "🛡️" },
    "Ruée de carapace": { genre: "charge", couleur: "#9fb4ff", symbole: "" },
    "Venin lent": { genre: "voile", couleur: "#8fd694", symbole: "☠" },
    "Morsure de meute": { genre: "impact", couleur: "#8fd694", symbole: "🦷" },
    "Hurlement": { genre: "onde", couleur: "#8fd694", symbole: "🐺" },
    "Traque": { genre: "charge", couleur: "#8fd694", symbole: "" },
    "Curée": { genre: "entaille", couleur: "#ef7a7a", symbole: "" },
    "Regard d'Epseinubul": { genre: "rayon", couleur: "#c58fff", symbole: "👁️" },
    "Voile d'ombre": { genre: "voile", couleur: "#c58fff", symbole: "" },
    "Retour de sort": { genre: "nova", couleur: "#c58fff", symbole: "" },
    "Chant de l'île": { genre: "aura", couleur: "#c58fff", symbole: "🌋" },

    // Créatures
    "Morsure": { genre: "impact", couleur: "#ef7a7a", symbole: "🦷" },
    "Charge": { genre: "charge", couleur: "#ef7a7a", symbole: "" },
    "Posture": { genre: "aura", couleur: "#9aa4bf", symbole: "🛡️" },
    "Poing de pierre": { genre: "impact", couleur: "#b0a48c", symbole: "🪨" },
    "Durcissement": { genre: "aura", couleur: "#b0a48c", symbole: "🪨" },
    "Éboulement": { genre: "nova", couleur: "#b0a48c", symbole: "" },
    "Effleurement": { genre: "voile", couleur: "#cfe4f5", symbole: "" },
    "Évanescence": { genre: "aura", couleur: "#cfe4f5", symbole: "🌫️" },
    "Cri glaçant": { genre: "onde", couleur: "#cfe4f5", symbole: "❄" },
    "Souffle ardent": { genre: "souffle", couleur: "#ff9a5c", symbole: "🔥" },
    "Écailles de braise": { genre: "aura", couleur: "#ff9a5c", symbole: "🔥" },
    "Coup de queue": { genre: "charge", couleur: "#ff9a5c", symbole: "" },
    "Rugissement": { genre: "onde", couleur: "#ff9a5c", symbole: "🐲" }
  };

  const DUREES = {
    aura: 950, onde: 760, impact: 660, charge: 760, trait: 680,
    salve: 860, rayon: 760, nova: 880, voile: 860, entaille: 620,
    eclair: 620, souffle: 900
  };

  // Les genres qui traversent l'écran : eux seuls méritent une traînée.
  const PROJECTILES = { trait: 1, salve: 1, charge: 1, rayon: 1, eclair: 1, souffle: 1 };
  // Ceux qui ne quittent pas leur lanceur : pas d'impact sur la cible.
  const SUR_SOI = { aura: 1, voile: 1 };

  const POS = { lanceurD: 24, cibleD: 72, lanceurG: 76, cibleG: 28 };

  function element(classes, gauche, couleur) {
    const el = document.createElement("div");
    el.className = classes;
    el.style.left = gauche + "%";
    el.style.setProperty("--fx", couleur);
    return el;
  }

  /* Les éclats projetés à l'impact : c'est ce qui donne le sentiment que
     quelque chose s'est brisé. Chacun part dans sa direction, avec sa
     distance et son retard — sans quoi on voit une étoile, pas un choc. */
  function eclats(couche, gauche, couleur, nombre) {
    const grappe = element("fx-el fx-eclats", gauche, couleur);
    for (let i = 0; i < nombre; i++) {
      const p = document.createElement("span");
      const angle = (360 / nombre) * i + (Math.random() * 26 - 13);
      p.className = "fx-eclat";
      p.style.setProperty("--a", angle + "deg");
      p.style.setProperty("--d", (34 + Math.random() * 40).toFixed(0) + "px");
      p.style.animationDelay = (Math.random() * 70).toFixed(0) + "ms";
      grappe.appendChild(p);
    }
    couche.appendChild(grappe);
    return grappe;
  }

  /* `versDroite` = l'attaquant est à gauche (le joueur) : les projectiles
     partent vers l'ennemi. On inverse pour les coups reçus. */
  function jouer(couche, nomSort, versDroite, surCible) {
    if (!couche) return 0;
    const sig = SIGNATURES[nomSort] || { genre: "impact", couleur: "#e6e9f5", symbole: "" };
    const duree = DUREES[sig.genre] || 660;
    if (!doux) return 0;

    const nes = [];
    const posLanceur = versDroite ? POS.lanceurD : POS.lanceurG;
    const posCible = versDroite ? POS.cibleD : POS.cibleG;
    const sens = versDroite ? " vers-d" : " vers-g";

    // 1. Le départ : le lanceur s'allume une fraction de seconde. On sait qui
    //    agit avant même de voir ce qui arrive.
    nes.push(element("fx-el fx-depart" + sens, posLanceur, sig.couleur));

    // 2. La forme du sort elle-même.
    const el = element(
      "fx-el fx-" + sig.genre + sens + (surCible ? " sur-cible" : " sur-lanceur"),
      SUR_SOI[sig.genre] || !surCible ? posLanceur : posCible,
      sig.couleur
    );
    if (sig.symbole) el.textContent = sig.symbole;

    // La salve envoie trois traits décalés : l'effet doit dire « plusieurs coups ».
    if (sig.genre === "salve") {
      el.textContent = "";
      for (let i = 0; i < 3; i++) {
        const t = document.createElement("span");
        t.className = "fx-trait";
        t.style.animationDelay = (i * 90) + "ms";
        t.style.top = (32 + i * 14) + "%";
        el.appendChild(t);
      }
    }

    // Une traînée derrière ce qui traverse l'écran : sans elle, un projectile
    // rapide n'est qu'un clignotement.
    if (PROJECTILES[sig.genre]) {
      const tr = document.createElement("span");
      tr.className = "fx-trainee";
      el.appendChild(tr);
    }
    nes.push(el);

    // 3. L'impact : l'éclair sur la cible, ses éclats, et l'onde de choc.
    if (surCible && !SUR_SOI[sig.genre]) {
      const retard = Math.round(duree * .42);
      const flash = element("fx-el fx-flash", posCible, sig.couleur);
      const choc = element("fx-el fx-choc", posCible, sig.couleur);
      const grappe = eclats(couche, posCible, sig.couleur, 9);
      [flash, choc, grappe].forEach((x) => { x.style.animationDelay = retard + "ms"; });
      grappe.querySelectorAll(".fx-eclat").forEach((p) => {
        p.style.animationDelay = (retard + Math.random() * 70).toFixed(0) + "ms";
      });
      nes.push(flash, choc);
    }

    nes.forEach((x) => { if (!x.parentNode) couche.appendChild(x); });
    const total = duree + 320;
    nes.forEach((x) => setTimeout(() => x.remove(), total));
    return duree;
  }

  return { jouer, SIGNATURES };
})();
