/* ASKARN — interface et déroulement de la partie

   Le combat est piloté par le joueur : il choisit un sort, le moteur avance
   d'un tour et renvoie les événements produits, que l'on affiche aussitôt. */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const SAUVEGARDE = "askarn_v2";
  const lent = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LIBELLES = {
    force: "Force", vitalite: "Vitalité", defense: "Défense",
    agilite: "Agilité", chance: "Chance", vitesse: "Vitesse",
    intelligence: "Intelligence", sagesse: "Sagesse"
  };
  const EXPLIQUE = {
    force: "dégâts infligés",
    vitalite: "points de vie",
    defense: "dégâts absorbés",
    agilite: "esquive et riposte",
    chance: "coups critiques",
    vitesse: "initiative, et rejouer",
    intelligence: "puissance des sorts",
    sagesse: "renforcements et sang-froid"
  };

  let perso = null;
  let ennemi = null;
  // Le serveur de comptes répond-il ? Décide si l'on propose la connexion.
  let serveurPresent = false;
  let animation = null;

  /* ---------- Écrans ---------- */
  function montrer(id) {
    // Une seule scène WebGL à la fois : on démonte avant de changer d'écran.
    // Une seule scène WebGL à la fois. Chaque écran qui en veut une la remonte
    // lui-même après l'affichage : on démonte donc systématiquement ici.
    if (typeof Perso3D !== "undefined") Perso3D.demonter();
    document.querySelectorAll(".ecran").forEach((e) => e.classList.remove("actif"));
    $(id).classList.add("actif");
    window.scrollTo(0, 0);
  }

  /* ---------- Sauvegarde ---------- */
  function sauver() {
    try { localStorage.setItem(SAUVEGARDE, JSON.stringify(perso)); } catch {}
    // Le cloud suit en arrière-plan : un échec réseau ne doit jamais bloquer le jeu.
    if (typeof Compte !== "undefined" && Compte.joueur) Compte.televerser(perso);
  }
  function charger() {
    try {
      const brut = localStorage.getItem(SAUVEGARDE);
      if (!brut) return null;
      const p = JSON.parse(brut);
      if (!p || !p.classe || !CLASSES[p.classe]) return null;
      // Une partie enregistrée avant l'arrivée des sorts doit rester jouable —
      // et une partie d'avant les sorts appris récupère ceux que son niveau
      // lui a déjà ouverts.
      p.equipes = Array.isArray(p.equipes) ? p.equipes : [];
      p.sorts = sortsDeCombat(p);
      // Une partie d'avant l'arrivée de l'intelligence et de la sagesse doit rester jouable.
      const socle = CLASSES[p.classe].base;
      Object.keys(socle).forEach((st) => { if (p.stats[st] == null) p.stats[st] = socle[st]; });
      p.sac = p.sac || {};
      p.vaincus = p.vaincus || {};
      // Partie d'avant les compagnons : on repart d'une équipe vide.
      p.compagnons = (p.compagnons || []).filter((c) => CLASSES[c] && c !== p.classe).slice(0, EQUIPE_MAX - 1);
      // Partie d'avant les éléments et la forge : on complète sans rien casser.
      p.element = CLASSES[p.classe].element;
      p.coffre = p.coffre || {};
      p.equipement = p.equipement || {};
      appliquerEquipement(p);
      if (!p.surnom) p.surnom = CLASSES[p.classe].titre;
      if (p.nom !== CLASSES[p.classe].nom) p.nom = CLASSES[p.classe].nom;
      return p;
    } catch { return null; }
  }

  /* ---------- Écran 0 : connexion ---------- */
  let modeCompte = "connexion";   // "connexion" | "inscription"

  function majFormulaire() {
    const inscrit = modeCompte === "inscription";
    $("ong-connexion").classList.toggle("on", !inscrit);
    $("ong-inscription").classList.toggle("on", inscrit);
    $("champ-pseudo").hidden = !inscrit;
    $("f-mdp").autocomplete = inscrit ? "new-password" : "current-password";
    $("f-valider").textContent = inscrit ? "Créer mon compte" : "Se connecter";
    $("f-erreur").hidden = true;
  }

  function erreurCompte(msg) {
    const e = $("f-erreur");
    e.textContent = msg;
    e.hidden = false;
  }

  async function preparerConnexion() {
    majFormulaire();
    const enLigne = await Compte.serveurDispo();

    // Sans serveur (double-clic sur index.html), on le dit franchement plutôt
    // que de laisser le joueur buter sur des boutons qui ne répondent pas.
    $("note-serveur").hidden = enLigne;
    $("form-compte").classList.toggle("inactif", !enLigne);
    $("social").classList.toggle("inactif", !enLigne);

    if (enLigne) {
      const f = await Compte.fournisseurs();
      document.querySelectorAll("[data-f]").forEach((b) => {
        const actif = Boolean(f[b.dataset.f]);
        b.disabled = !actif;
        b.title = actif ? "" : "Pas encore configuré par l'administrateur du jeu";
      });
    }
  }

  $("ong-connexion").addEventListener("click", () => { modeCompte = "connexion"; majFormulaire(); });
  $("ong-inscription").addEventListener("click", () => { modeCompte = "inscription"; majFormulaire(); });

  $("social").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b || b.disabled) return;
    window.location.href = "/api/auth/" + b.dataset.f;
  });

  $("form-compte").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("f-email").value.trim();
    const mdp = $("f-mdp").value;
    const pseudo = $("f-pseudo").value.trim();
    const bouton = $("f-valider");

    bouton.disabled = true;
    try {
      if (modeCompte === "inscription") await Compte.inscription(email, mdp, pseudo);
      else await Compte.connexion(email, mdp);
      await entrerDansLeJeu();
    } catch (err) {
      erreurCompte(err.message);
    } finally {
      bouton.disabled = false;
    }
  });

  $("btn-invite").addEventListener("click", () => entrerDansLeJeu());

  /* Point d'entrée unique après la connexion (ou son refus) : c'est ici qu'on
     arbitre entre la partie locale et celle du cloud. */
  async function entrerDansLeJeu() {
    const local = charger();

    if (Compte.joueur) {
      const distant = await Compte.telecharger();
      const choix = Compte.plusAvancee(local, distant);
      perso = choix.perso;
      if (perso) {
        // La partie retenue devient la référence des deux côtés.
        sauver();
        if (choix.source === "local") Compte.televerser(perso);
      }
    } else {
      perso = local;
    }

    if (perso) { montrer("ecran-fiche"); rendreFiche(); }
    else { montrer("ecran-classes"); rendreCarrousel(); }
  }

  function rendreBandeauCompte() {
    const b = $("bandeau-compte");
    if (!b) return;
    if (Compte.joueur) {
      const j = Compte.joueur;
      b.innerHTML = `
        <span class="bc-etat en-ligne">☁ Sauvegarde dans le cloud</span>
        <span class="bc-pseudo">${j.pseudo}</span>
        <button type="button" class="lien" id="btn-deconnexion">Déconnexion</button>`;
      b.querySelector("#btn-deconnexion").addEventListener("click", async () => {
        await Compte.deconnexion();
        rendreBandeauCompte();
      });
    } else {
      /* Sans serveur, on ne propose pas de créer un compte : le bouton
         mènerait à un formulaire mort. On dit simplement où vit la partie. */
      b.innerHTML = `
        <span class="bc-etat hors-ligne">Partie locale, sur cet appareil</span>
        ${serveurPresent
          ? `<button type="button" class="lien" id="btn-vers-connexion">Créer un compte</button>`
          : `<span class="bc-note">La sauvegarde en ligne n'est pas activée sur cette version.</span>`}`;
      const vers = b.querySelector("#btn-vers-connexion");
      if (vers) vers.addEventListener("click", () => {
        montrer("ecran-connexion");
        preparerConnexion();
      });
    }
  }

  /* ---------- Écran 1 : choix du héros (carrousel) ---------- */
  const CLES = Object.keys(CLASSES);
  let iHero = 0;

  /* Les six notes du héros, en pastilles de 1 à 5. La difficulté est la seule
     où « beaucoup » n'est pas une bonne nouvelle : elle est marquée à part,
     sinon on lit une barre pleine comme une qualité. */
  const NOTES = [
    { cle: "jouabilite", nom: "Jouabilité", aide: "à quel point la classe pardonne les erreurs" },
    { cle: "maniabilite", nom: "Maniabilité", aide: "sa souplesse : sait-elle changer de plan en plein combat ?" },
    { cle: "difficulte", nom: "Difficulté", aide: "ce qu'elle exige du joueur", envers: true },
    { cle: "attaque", nom: "Attaque", aide: "la pression qu'elle met à l'adversaire" },
    { cle: "defense", nom: "Défense", aide: "ce qu'elle encaisse avant de tomber" },
    { cle: "sorts", nom: "Sorts", aide: "ce que son grimoire apporte au-delà des coups" }
  ];

  function notesHero(c) {
    const n = c.notes || {};
    return NOTES.map((d) => {
      const v = n[d.cle] || 0;
      const points = [1, 2, 3, 4, 5]
        .map((i) => `<i class="pt${i <= v ? " plein" : ""}"></i>`).join("");
      return `
        <div class="note${d.envers ? " envers" : ""}" title="${d.nom} — ${d.aide}">
          <span class="note-nom">${d.nom}</span>
          <span class="note-points" role="img" aria-label="${v} sur 5">${points}</span>
        </div>`;
    }).join("");
  }

  function rendreCarrousel() {
    const cle = CLES[iHero];
    const c = CLASSES[cle];
    document.documentElement.style.setProperty("--classe", c.couleur);

    /* Le héros à gauche, tout ce qui se lit à droite. Auparavant la silhouette
       occupait toute la largeur et repoussait la description sous la ligne de
       flottaison : on choisissait sans avoir rien lu. */
    $("carrousel-scene").innerHTML = `
      <article class="hero-carte" data-classe="${cle}">
        <div class="hc-vitrine">
          <div class="hc-avatar" id="hc-avatar">${Avatars.pourClasse(cle)}</div>
          <div class="hc-notes">${notesHero(c)}</div>
          <button type="button" class="btn grand" id="btn-choisir">Jouer ${c.nom}</button>
        </div>

        <div class="hc-texte">
          <h3>${c.nom}</h3>
          <p class="hc-role"><i>${c.role} · ${c.titre}</i></p>
          <p class="hc-resume">${c.resume}</p>
          <p class="hc-histoire">${c.histoire}</p>
          <p class="hc-style"><span>Style de jeu</span> ${c.faiblesse}</p>
          <div class="hc-sorts">
            ${SORTS[cle].map((sp) => `<span class="hc-sort ${sp.type}" title="${resumeSort(sp)}">${sp.nom}</span>`).join("")}
            ${(SORTS_APPRIS[cle] || []).map((sp) => `<span class="hc-sort futur" title="Appris au niveau ${sp.niveau} — ${resumeSort(sp)}">${sp.nom} <i>niv. ${sp.niveau}</i></span>`).join("")}
          </div>
        </div>
      </article>`;

    $("puces").innerHTML = CLES.map((k, i) =>
      `<button type="button" class="puce ${i === iHero ? "on" : ""}" data-i="${i}" aria-label="${CLASSES[k].nom}"></button>`).join("");

    // La 3D remplace la silhouette quand elle est disponible ; sinon le SVG
    // reste en place et le jeu ne perd rien.
    const socle = $("hc-avatar");
    if (typeof Perso3D !== "undefined" && Perso3D.monter(socle, cle)) {
      socle.classList.add("en-3d");
      socle.insertAdjacentHTML("beforeend", '<span class="p3d-aide">Fais glisser pour tourner</span>');
    }
  }

  function glisser(pas) {
    iHero = (iHero + pas + CLES.length) % CLES.length;
    const sc = $("carrousel-scene");
    sc.classList.remove("gauche", "droite");
    void sc.offsetWidth;
    sc.classList.add(pas > 0 ? "droite" : "gauche");
    rendreCarrousel();
  }

  $("prec").addEventListener("click", () => glisser(-1));
  $("suiv").addEventListener("click", () => glisser(1));
  $("puces").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (!b) return;
    iHero = Number(b.dataset.i);
    rendreCarrousel();
  });
  document.addEventListener("keydown", (e) => {
    if (!$("ecran-classes").classList.contains("actif")) return;
    if (e.key === "ArrowLeft") glisser(-1);
    if (e.key === "ArrowRight") glisser(1);
  });

  /* Le bouton vit dans la carte du héros, qui est réécrite à chaque changement
     de personnage : on écoute donc la scène, pas le bouton — sinon l'écouteur
     disparaîtrait au premier glissement. */
  $("carrousel-scene").addEventListener("click", (e) => {
    if (!e.target.closest("#btn-choisir")) return;
    perso = creerPersonnage(CLES[iHero]);
    perso.compagnons = [];
    perso.equipes = [];
    perso.coffre = {};
    perso.equipement = {};
    sauver();
    montrer("ecran-fiche");
    rendreFiche();
  });

  /* ---------- Écran 2 : fiche de personnage ---------- */
  function rendreFiche() {
    const c = CLASSES[perso.classe];
    document.documentElement.style.setProperty("--classe", c.couleur);

    const cadre = $("avatar-cadre");
    cadre.innerHTML = Avatars.pourClasse(perso.classe);
    if (typeof Perso3D !== "undefined" && Perso3D.monter(cadre, perso.classe)) {
      cadre.classList.add("en-3d");
    }
    $("perso-nom").textContent = perso.nom;
    const el = ELEMENTS[perso.element];
    $("perso-classe").innerHTML = `<i>${perso.surnom || c.titre}</i> · ${c.role}` +
      (el ? ` <span class="badge-elem" style="--e:${el.couleur}" title="${el.texte}">${el.emoji} ${el.nom}</span>` : "");
    $("perso-niveau").textContent = "Niveau " + perso.niveau;

    const pct = Math.min(100, perso.xp / perso.xpRequis * 100);
    $("xp-remplie").style.width = pct + "%";
    $("xp-txt").textContent = perso.xp + " / " + perso.xpRequis + " XP";

    const libres = $("points-libres");
    libres.hidden = perso.points <= 0;
    $("points-nb").textContent = perso.points;

    // La plus haute stat sert d'échelle : les barres restent lisibles à tout niveau.
    const max = Math.max(...Object.values(perso.stats));
    const port = bonusEquipement(perso);
    $("stats").innerHTML = Object.keys(LIBELLES).map((s) => `
      <div class="stat">
        <div class="stat-tete">
          <span class="stat-nom">${LIBELLES[s]}</span>
          <span class="stat-val">${perso.stats[s]}${port[s] ? `<i class="stat-plus">+${port[s]}</i>` : ""}</span>
        </div>
        <div class="stat-piste"><div class="stat-remplie" style="width:${perso.stats[s] / max * 100}%"></div></div>
        <div class="stat-role">${EXPLIQUE[s]}</div>
        ${perso.points > 0 ? `<button type="button" class="plus" data-stat="${s}" aria-label="Augmenter ${LIBELLES[s]}">+</button>` : ""}
      </div>`).join("");

    // Ce que les stats donnent concrètement — sinon les chiffres restent abstraits.
    const esq = Combat.chanceEsquive(perso.stats.agilite, 8).toFixed(0);
    const crit = Combat.chanceCritique(perso.stats.chance).toFixed(0);
    $("derives").innerHTML = `
      <div><strong>${esq}%</strong><span>esquive (face à une vitesse moyenne)</span></div>
      <div><strong>${crit}%</strong><span>coup critique</span></div>
      <div><strong>${perso.victoires}</strong><span>victoire(s)</span></div>`;

    rendreProgression();
    rendreGrimoire();
    rendreEquipe();
    rendreSac();
    rendreBandeauCompte();
    majPastilleForge();
  }

  /* ---------- La Forge ----------
     Deux colonnes : ce qu'on porte, et ce qu'on peut fabriquer. Une recette
     montre toujours ce qui manque et où le trouver — une recette qu'on ne peut
     pas faire doit donner envie d'aller chercher, pas seulement dire « non ». */

  // Qui lâche ce matériau ? On le dit, sinon une recette manquante est un mur.
  function provenance(nomMateriau) {
    const m = BESTIAIRE.find((x) => (x.butin || []).some((o) => o.nom === nomMateriau));
    return m ? m.nom : null;
  }

  function rendreEmplacements() {
    const porte = perso.equipement || {};
    const bonus = bonusEquipement(perso);
    const n = Object.keys(porte).length;

    $("forge-total").textContent = `— ${n}/${EMPLACEMENTS.length} porté${n > 1 ? "s" : ""}`;
    $("emplacements").innerHTML = EMPLACEMENTS.map((e) => {
      const o = objetParCle(porte[e.cle]);
      const p = o ? PALIERS[o.palier] : null;
      return `
        <div class="emplacement${o ? " garni " + o.palier : ""}" ${p ? `style="--rar:${p.couleur}"` : ""}>
          <span class="emp-med">${o ? o.emoji : e.emoji}</span>
          <span class="emp-corps">
            <span class="emp-nom">${o ? o.nom : e.nom}</span>
            <span class="emp-detail">${o
              ? Object.entries(o.bonus).map(([s, v]) => `+${v} ${LIBELLES[s]}`).join(" · ")
              : "vide"}</span>
          </span>
          ${o ? `<button type="button" class="emp-retirer" data-retirer="${e.cle}" title="Retirer">×</button>` : ""}
        </div>`;
    }).join("") + `
      <p class="emp-somme">${Object.keys(bonus).length
        ? "Total porté : " + Object.entries(bonus).map(([s, v]) => `<b>+${v}</b> ${LIBELLES[s]}`).join(" · ")
        : "Tu ne portes rien. Le premier objet se fabrique dès le niveau 1."}</p>`;
  }

  function rendreRecettes() {
    const pretes = recettesPretes(perso);
    $("recettes-total").textContent = pretes
      ? `— ${pretes} fabricable${pretes > 1 ? "s" : ""} tout de suite`
      : "— aucune fabricable pour l'instant";

    $("recettes").innerHTML = Object.keys(PALIERS).map((clePalier) => {
      const p = PALIERS[clePalier];
      const lot = OBJETS.filter((o) => o.palier === clePalier);
      const ouvert = perso.niveau >= p.niveau;

      return `
        <div class="palier ${clePalier}${ouvert ? "" : " ferme"}" style="--rar:${p.couleur}">
          <h4 class="palier-titre">
            ${p.nom}
            <span>${ouvert ? `à partir du niveau ${p.niveau}` : `🔒 niveau ${p.niveau} requis`}</span>
          </h4>
          <div class="palier-lot">
            ${lot.map((o) => carteObjet(o, ouvert)).join("")}
          </div>
        </div>`;
    }).join("");
  }

  function carteObjet(o, palierOuvert) {
    const manque = manquePour(perso, o);
    const pret = palierOuvert && manque.length === 0;
    const possede = (perso.coffre || {})[o.cle] || 0;
    const porte = (perso.equipement || {})[o.emplacement] === o.cle;
    const el = ELEMENTS[o.element];

    const materiaux = Object.entries(o.recette).map(([nom, n]) => {
      const eu = ((perso.sac || {})[nom] || {}).n || 0;
      const ok = eu >= n;
      const source = provenance(nom);
      return `<span class="mat ${ok ? "ok" : "manque"}"
                    title="${nom} — ${eu}/${n}${source ? ` · lâché par ${source}` : ""}">
        ${nom} <b>${eu}/${n}</b>
      </span>`;
    }).join("");

    return `
      <article class="objet-carte ${o.palier}${pret ? " pret" : ""}${porte ? " porte" : ""}">
        <div class="oc-tete">
          <span class="oc-med">${o.emoji}</span>
          <span class="oc-ident">
            <b>${o.nom}</b>
            <i>${(emplacementParCle(o.emplacement) || {}).nom}${el ? ` · ${el.emoji} ${el.nom}` : ""}</i>
          </span>
          ${possede ? `<span class="oc-possede">×${possede}</span>` : ""}
        </div>
        <p class="oc-texte">${o.texte}</p>
        <div class="oc-bonus">${Object.entries(o.bonus).map(([s, v]) => `<span>+${v} ${LIBELLES[s]}</span>`).join("")}</div>
        <div class="oc-mats">${materiaux}</div>
        <div class="oc-actions">
          ${possede
            ? (porte
                ? `<button type="button" class="btn oc-btn" disabled>Porté</button>`
                : `<button type="button" class="btn oc-btn" data-equiper="${o.cle}">Équiper</button>`)
            : ""}
          <button type="button" class="btn oc-btn ${pret ? "" : "fantome"}" data-forger="${o.cle}" ${pret ? "" : "disabled"}>
            ${pret ? "Forger" : palierOuvert ? "Matériaux manquants" : `Niveau ${PALIERS[o.palier].niveau}`}
          </button>
        </div>
      </article>`;
  }

  function rendreForge() {
    rendreEmplacements();
    rendreRecettes();
  }

  // La pastille sur le bouton de la fiche : une forge qui attend doit se voir.
  function majPastilleForge() {
    const n = recettesPretes(perso);
    const p = $("forge-pastille");
    p.hidden = n === 0;
    p.textContent = n;
  }

  $("btn-forge").addEventListener("click", () => { rendreForge(); montrer("ecran-forge"); });
  $("btn-forge-retour").addEventListener("click", () => { montrer("ecran-fiche"); rendreFiche(); });

  $("emplacements").addEventListener("click", (e) => {
    const b = e.target.closest("[data-retirer]");
    if (!b) return;
    retirer(perso, b.dataset.retirer);
    appliquerEquipement(perso);
    sauver();
    rendreForge();
  });

  $("recettes").addEventListener("click", (e) => {
    const f = e.target.closest("[data-forger]");
    const q = e.target.closest("[data-equiper]");

    if (q) {
      equiper(perso, q.dataset.equiper);
      appliquerEquipement(perso);
      sauver();
      rendreForge();
      return;
    }
    if (!f) return;

    const objet = objetParCle(f.dataset.forger);
    // On relève les matériaux AVANT la fabrication : la cinématique montre ce
    // qu'on donne autant que ce qu'on reçoit.
    const donnes = Object.entries(objet.recette).map(([nom, n]) => ({
      nom, n, emoji: ((perso.sac || {})[nom] || {}).emoji || "◆"
    }));

    if (!fabriquer(perso, objet.cle)) return;
    appliquerEquipement(perso);
    sauver();
    Cinema.forge(objet, donnes, () => { rendreForge(); majPastilleForge(); });
  });

  /* ---------- Le grimoire ----------
     Les sorts connus, et celui qui vient. Un joueur doit pouvoir préparer sa
     montée de niveau : savoir qu'un sort attend au palier suivant vaut mieux
     que de le découvrir par surprise au milieu d'un combat. */
  function rendreGrimoire() {
    const connus = sortsDe(perso);
    const emportes = sortsDeCombat(perso);
    const suivant = prochainSort(perso);
    const nom = (s) => s.nom;

    $("grimoire-compte").textContent =
      `— ${connus.length} connu${connus.length > 1 ? "s" : ""}, ${emportes.length}/${SORTS_EN_COMBAT} emporté${emportes.length > 1 ? "s" : ""}`;

    const entete = connus.length > SORTS_EN_COMBAT
      ? `<p class="grimoire-aide">Tu emportes <b>${SORTS_EN_COMBAT} sorts</b> au combat — touche-les pour composer ta barre. Les autres restent appris : ils t'attendent au prochain changement d'adversaire.</p>`
      : "";

    $("grimoire").innerHTML = entete + connus.map((sp) => {
      const appris = SORTS[perso.classe].indexOf(sp) === -1;
      const e = ELEMENTS[elementDuSort(sp, perso.element)];
      const pris = emportes.map(nom).includes(sp.nom);
      return `
        <button type="button" class="sort-fiche ${sp.type}${appris ? " appris" : ""}${pris ? " emporte" : ""}"
                data-emporter="${sp.nom}" aria-pressed="${pris}"
                ${e ? `style="--e:${e.couleur}"` : ""}>
          <span class="sf-tete">
            <b>${sp.nom}</b>
            ${e ? `<i class="sf-elem" title="${e.nom}">${e.emoji}</i>` : ""}
            ${sp.niveau ? `<i class="sf-niveau">niv. ${sp.niveau}</i>` : ""}
            ${sp.recharge ? `<i class="sf-recharge">recharge ${sp.recharge}</i>` : ""}
          </span>
          <span class="sf-effet">${resumeSort(sp)}</span>
        </button>`;
    }).join("") + (suivant
      ? `<p class="grimoire-suite">Prochain sort au <b>niveau ${suivant.niveau}</b> — encore ${suivant.niveau - perso.niveau} niveau${suivant.niveau - perso.niveau > 1 ? "x" : ""}.</p>`
      : `<p class="grimoire-suite">Ton grimoire est complet : <b>${connus.length} sorts</b>.</p>`);
  }

  /* Composer sa barre. On refuse de descendre sous un sort et de dépasser six,
     et on garde l'ordre du grimoire pour que la barre ne se réorganise pas
     sous les doigts du joueur. */
  $("grimoire").addEventListener("click", (e) => {
    const b = e.target.closest("[data-emporter]");
    if (!b) return;

    const connus = sortsDe(perso);
    if (connus.length <= SORTS_EN_COMBAT) return;      // rien à composer

    const actuels = sortsDeCombat(perso).map((s) => s.nom);
    const choisi = b.dataset.emporter;
    const dedans = actuels.includes(choisi);

    if (dedans && actuels.length <= 1) return;         // jamais de barre vide
    if (!dedans && actuels.length >= SORTS_EN_COMBAT) {
      $("grimoire-compte").textContent = `— barre pleine : retire un sort d'abord`;
      return;
    }

    const suite = dedans ? actuels.filter((n) => n !== choisi) : actuels.concat(choisi);
    perso.equipes = connus.filter((s) => suite.includes(s.nom)).map((s) => s.nom);
    perso.sorts = sortsDeCombat(perso);
    sauver();
    rendreGrimoire();
  });

  /* ---------- L'équipe ----------
     Deux compagnons au plus, recrutés parmi les autres classes. Ils ne sont
     pas pilotés : ils agissent seuls, un cran en dessous du héros. C'est la
     réponse aux quatre boss, qu'un combattant seul ne peut pas franchir. */

  const compagnonsDe = () => (perso.compagnons = perso.compagnons || []);
  const tailleEquipe = () => 1 + compagnonsDe().length;

  function rendreEquipe() {
    const bloc = $("equipe");
    const ouvert = compagnonsDebloques(perso);
    const choisis = compagnonsDe();

    $("equipe-compte").textContent = ouvert
      ? `— ${tailleEquipe()} combattant${tailleEquipe() > 1 ? "s" : ""} sur ${EQUIPE_MAX}`
      : "— verrouillée";

    if (!ouvert) {
      const arene = regionParCle("arene");
      bloc.innerHTML = `<p class="equipe-verrou">🔒 Tu combats seul pour l'instant. Franchis <b>${arene.nom}</b> pour recruter des compagnons — d'abord apprendre à se débrouiller, ensuite s'entourer.</p>`;
      return;
    }

    bloc.innerHTML = `
      <p class="equipe-aide">Choisis jusqu'à <b>${EQUIPE_MAX - 1}</b> compagnons. Ils combattent d'eux-mêmes, à ${Math.round(RATIO_COMPAGNON * 100)} % de ta puissance — une aide, pas un remplaçant.</p>
      <div class="equipe-choix">
        ${CLES.filter((c) => c !== perso.classe).map((c) => {
          const k = CLASSES[c];
          const pris = choisis.includes(c);
          const complet = !pris && choisis.length >= EQUIPE_MAX - 1;
          return `
            <button type="button" class="compagnon${pris ? " pris" : ""}${complet ? " complet" : ""}"
                    data-compagnon="${c}" style="--classe-c:${k.couleur}"
                    aria-pressed="${pris}"
                    title="${complet ? "Équipe complète — retire d'abord quelqu'un" : k.resume}">
              <span class="comp-med">${Avatars.pourClasse(c)}</span>
              <span class="comp-ident">
                <b>${k.nom}</b>
                <i>${k.role}</i>
              </span>
              <span class="comp-etat">${pris ? "dans l'équipe" : complet ? "—" : "recruter"}</span>
            </button>`;
        }).join("")}
      </div>`;
  }

  $("equipe").addEventListener("click", (e) => {
    const b = e.target.closest("[data-compagnon]");
    if (!b || !compagnonsDebloques(perso)) return;
    const cle = b.dataset.compagnon;
    const choisis = compagnonsDe();
    const i = choisis.indexOf(cle);

    if (i >= 0) choisis.splice(i, 1);
    else if (choisis.length < EQUIPE_MAX - 1) choisis.push(cle);
    else return;                       // équipe complète : on ne remplace pas en douce

    sauver();
    rendreEquipe();
  });

  /* La progression rend visible ce que le joueur a accompli : sans elle, monter
     de niveau reste un chiffre sans histoire. */
  function rendreProgression() {
    const battus = Object.keys(perso.vaincus || {}).length;
    const total = BESTIAIRE.length;
    const pct = Math.round(battus / total * 100);

    $("progression").innerHTML = `
      <div class="prog-piste" role="img" aria-label="${battus} créatures vaincues sur ${total}">
        <div class="prog-remplie" style="width:${pct}%"></div>
      </div>
      <p class="prog-txt"><b>${battus}</b> créature${battus > 1 ? "s" : ""} vaincue${battus > 1 ? "s" : ""} sur ${total}</p>
      <div class="bestiaire">
        ${BESTIAIRE.map((m) => {
          const fait = (perso.vaincus || {})[m.cle];
          return `<span class="best-item ${fait ? "fait" : ""}" title="${fait ? m.nom + " — vaincu " + fait + " fois" : m.nom + " — jamais vaincu"}">
            ${m.emoji}${fait ? `<i>${fait}</i>` : ""}
          </span>`;
        }).join("")}
      </div>
      ${perso.asablokVaincu
        ? `<p class="prog-exploit">👑 Tu as vaincu Asablok, le roi des dragons.</p>`
        : `<p class="prog-but">Objectif : terrasser <b>Asablok</b>.</p>`}`;
  }

  // Rareté lue depuis le taux de chute : un objet à 5 % doit se voir.
  function rarete(taux) {
    if (taux >= 100) return { cle: "commun", nom: "Commun" };
    if (taux >= 20) return { cle: "rare", nom: "Rare" };
    return { cle: "legendaire", nom: "Légendaire" };
  }

  function rendreSac() {
    const sac = perso.sac || {};
    // Les pièces rares d'abord : le sac doit se lire comme un tableau de chasse.
    const objets = Object.entries(sac).sort((a, b) => (a[1].taux || 100) - (b[1].taux || 100));
    const total = objets.reduce((n, [, o]) => n + o.n, 0);
    $("sac-compte").textContent = total ? `— ${objets.length} type${objets.length > 1 ? "s" : ""}, ${total} objet${total > 1 ? "s" : ""}` : "";

    // Un matériau qui sert à une recette doit le dire : c'est ce qui manquait
    // au Sac — on y voyait un tableau de chasse, pas des ingrédients.
    const utilise = (nom) => OBJETS.filter((o) => o.recette[nom]);

    $("sac").innerHTML = objets.length
      ? objets.map(([nom, o]) => {
          const r = rarete(o.taux || 100);
          const rec = utilise(nom);
          return `
          <div class="objet ${r.cle}${rec.length ? " ingredient" : ""}"
               title="${nom} — ${r.nom} (${o.taux || 100}% de chute)${rec.length ? `\nEntre dans : ${rec.map((x) => x.nom).join(", ")}` : ""}">
            <span class="objet-emoji">${o.emoji}</span>
            <span class="objet-corps">
              <span class="objet-nom">${nom}</span>
              <span class="objet-rarete">${rec.length ? `${rec.length} recette${rec.length > 1 ? "s" : ""}` : r.nom}</span>
            </span>
            <span class="objet-n">×${o.n}</span>
          </div>`;
        }).join("")
      : `<p class="sac-vide">Ton sac est vide. Chaque créature laisse quelque chose derrière elle — et les pièces rares se méritent.</p>`;
  }

  $("stats").addEventListener("click", (e) => {
    const b = e.target.closest("[data-stat]");
    if (!b || perso.points <= 0) return;
    const s = b.dataset.stat;
    perso.stats[s] += s === "vitalite" ? 5 : 1;   // la vitalité progresse par paliers plus larges
    perso.points--;
    if (s === "vitalite") perso.pv = perso.stats.vitalite;
    sauver();
    rendreFiche();
  });

  $("btn-aventure").addEventListener("click", () => { rendreCarte(); montrer("ecran-carte"); });
  $("btn-retour-fiche").addEventListener("click", () => { montrer("ecran-fiche"); rendreFiche(); });
  $("btn-recommencer").addEventListener("click", () => {
    if (!confirm("Abandonner ce personnage et en créer un autre ?")) return;
    perso = null;
    try { localStorage.removeItem(SAUVEGARDE); } catch {}
    montrer("ecran-classes");
  });

  /* ---------- Écran 3 : la carte du monde ----------
     Les neuf lieux sont posés sur le plan d'après leurs coordonnées (en % du
     plan, déjà écrites dans geographie.js). Une porte fermée doit toujours dire
     pourquoi elle l'est : le joueur ne reste jamais devant un mur muet. */

  let regionCourante = null;

  const monstre = (cle) => BESTIAIRE.find((m) => m.cle === cle) || null;
  const estZone = (lieu) => Boolean(lieu && lieu.boss);
  const lieuParCle = (cle) => regionParCle(cle) || zoneParCle(cle);

  // Une zone de butin se parcourt comme une région : ses habitants, puis son boss.
  const creaturesDuLieu = (l) => (estZone(l) ? [...l.creatures, l.boss] : l.creatures);

  function etatLieu(l) {
    if (estZone(l)) {
      if (!butinOuvert(perso)) return { cle: "verrouille", info: "Franchis les cinq régions" };
      const battu = (perso.vaincus || {})[l.boss];
      const nomBoss = (monstre(l.boss) || {}).nom || l.boss;
      return battu
        ? { cle: "franchi", info: `${nomBoss} vaincu ×${battu}` }
        : { cle: "ouvert", info: `Boss : ${nomBoss}` };
    }
    if (!regionOuverte(perso, l.cle)) {
      const requise = regionParCle(l.requiert);
      return { cle: "verrouille", info: "franchis d'abord " + (requise ? requise.nom : "la région précédente") };
    }
    const faits = l.creatures.filter((c) => (perso.vaincus || {})[c]).length;
    const compte = `${faits}/${l.creatures.length}`;
    return regionFranchie(perso, l.cle)
      ? { cle: "franchi", info: `Niveaux ${l.niveaux} · ${compte} ✓` }
      : { cle: "ouvert", info: `Niveaux ${l.niveaux} · ${compte}` };
  }

  function rendreCarte() {
    const pts = (arr) => arr.map((l) => `${l.carte.x},${l.carte.y}`).join(" ");
    const noobs = regionParCle("noobs").carte;
    const plaines = zoneParCle("plaines").carte;

    // Deux routes : celle du sud relie les cinq régions dans l'ordre, celle du
    // nord relie les terres de butin. Le raccord entre les deux se fait au bout.
    const routes = `
      <svg class="carte-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline class="route" points="${pts(REGIONS)}" />
        <polyline class="route nord" points="${pts(ZONES_BUTIN)}" />
        <line class="route nord" x1="${noobs.x}" y1="${noobs.y}" x2="${plaines.x}" y2="${plaines.y}" />
      </svg>`;

    $("carte-plan").innerHTML = routes + [...REGIONS, ...ZONES_BUTIN].map((l) => {
      const e = etatLieu(l);
      // Le décor du lieu est sa vraie signature : on doit reconnaître l'Arène
      // ou la Forêt avant d'avoir lu l'étiquette. Un lieu verrouillé garde son
      // paysage, mais éteint : on voit ce qu'on rate.
      return `
        <button type="button" class="lieu ${e.cle}${estZone(l) ? " butin" : ""}"
                style="left:${l.carte.x}%; top:${l.carte.y}%; --lieu:${l.couleur}"
                data-lieu="${l.cle}">
          <span class="lieu-vue">
            ${Decors.pour(l.cle, "vignette")}
            <span class="lieu-med">${e.cle === "verrouille" ? "🔒" : l.emoji}</span>
          </span>
          <span class="lieu-corps">
            <span class="lieu-nom">${l.nom}</span>
            <span class="lieu-info">${e.info}</span>
          </span>
        </button>`;
    }).join("");

    const p = progressionMonde(perso);
    $("carte-etat").innerHTML = p.butin
      ? "Les cinq régions sont franchies — <b>les terres de butin sont ouvertes</b>."
      : `<b>${p.faites}</b> région${p.faites > 1 ? "s" : ""} franchie${p.faites > 1 ? "s" : ""} sur ${p.total}.`;
  }

  $("carte-plan").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lieu]");
    if (!b) return;
    const l = lieuParCle(b.dataset.lieu);
    const etat = etatLieu(l);
    if (etat.cle === "verrouille") {
      $("carte-etat").innerHTML = `🔒 <b>${l.nom}</b> — ${etat.info}.`;
      b.classList.remove("refus");
      void b.offsetWidth;
      b.classList.add("refus");
      return;
    }
    rendreRegion(l.cle);
    montrer("ecran-region");
  });

  /* ---------- Écran 3 bis : une région, ses créatures et leur butin ---------- */

  /* Aperçu sans tirage aléatoire : `creerEnnemi()` fait varier les stats à
     chaque appel, ce qui ferait sauter les chiffres affichés d'un rendu à
     l'autre. Le combat, lui, continue d'utiliser `creerEnnemi()`. */
  function apercuCreature(m) {
    const echelle = m.boss ? 1 : 1 + (perso.niveau - 1) * .13;
    return {
      niveau: Math.max(1, perso.niveau + m.palier - 3),
      vitalite: Math.round(m.base.vitalite * echelle),
      xp: xpGagne(m, perso.niveau)
    };
  }

  function difficulte(niveauMonstre) {
    const ecart = niveauMonstre - perso.niveau;
    if (ecart <= -3) return { cle: "facile", nom: "facile" };
    if (ecart <= 1) return { cle: "mesure", nom: "mesuré" };
    if (ecart <= 4) return { cle: "rude", nom: "rude" };
    return { cle: "mortel", nom: "mortel" };
  }

  /* Le butin annoncé avant le combat : c'est ce qui donne une raison de choisir
     une créature plutôt qu'une autre. Ce qu'on possède déjà est marqué. */
  function rangeeButin(m) {
    if (!m.butin || !m.butin.length) return "";
    return `<div class="butins">${m.butin.map((o) => {
      const r = rarete(o.taux);
      const eu = (perso.sac || {})[o.nom];
      return `<span class="butin ${r.cle}${eu ? " obtenu" : ""}"
                    title="${o.nom} — ${r.nom}, ${o.taux}% de chute${eu ? ` · tu en as ${eu.n}` : ""}">
        <i>${o.emoji}</i><b>${o.taux}%</b>${eu ? `<u>×${eu.n}</u>` : ""}
      </span>`;
    }).join("")}</div>`;
  }

  function carteMonstre(cleM) {
    const m = monstre(cleM);
    if (!m) return "";
    const a = apercuCreature(m);
    const d = difficulte(a.niveau);
    const vaincu = (perso.vaincus || {})[m.cle] || 0;

    /* Un boss exige un nombre de combattants. On refuse le combat plutôt que de
       laisser le joueur y aller pour rien — et on dit précisément ce qui manque. */
    const requis = equipeRequise(m.cle);
    const manque = requis - tailleEquipe();
    const bloque = manque > 0;

    return `
      <article class="carte-monstre${m.boss ? " boss" : ""}${bloque ? " bloque" : ""}">
        ${m.boss ? `<span class="cm-boss">Boss · équipe requise : ${requis}</span>` : ""}
        <div class="cm-tete">
          <div class="cm-med">${m.emoji}</div>
          <div class="cm-ident">
            <h3>${m.nom}</h3>
            <p class="cm-niveau">Niveau ${a.niveau} · ${a.vitalite} PV <span class="cm-diff ${d.cle}">${d.nom}</span></p>
          </div>
        </div>
        <p class="cm-note">${m.note}</p>
        ${rangeeButin(m)}
        <div class="cm-pied">
          <span class="cm-xp">+${a.xp} XP</span>
          <span class="cm-vaincu">${vaincu ? `vaincu ×${vaincu}` : "jamais vaincu"}</span>
        </div>
        ${bloque
          ? `<p class="cm-manque">🔒 Il faut être <b>${requis}</b> — recrute ${manque} compagnon${manque > 1 ? "s" : ""} de plus sur ta fiche.</p>
             <button type="button" class="btn cm-btn" disabled>Combat impossible seul</button>`
          : `<button type="button" class="btn cm-btn" data-monstre="${m.cle}">Combattre</button>`}
      </article>`;
  }

  function rendreRegion(cle) {
    const l = lieuParCle(cle);
    if (!l) return;
    regionCourante = cle;
    document.documentElement.style.setProperty("--region", l.couleur);

    const zone = estZone(l);
    $("region-tete").innerHTML = `
      <div class="rt-decor">${Decors.pour(l.cle, "bandeau")}</div>
      <div class="rt-med" style="--lieu:${l.couleur}">${l.emoji}</div>
      <div class="rt-corps">
        <h2>${l.nom}</h2>
        <p class="rt-bande">${zone ? "Terre de butin" : "Niveaux " + l.niveaux}</p>
        <p class="rt-ambiance">${l.ambiance}</p>
        ${l.ironie ? `<p class="rt-ironie">${l.ironie}</p>` : ""}
        ${l.lecon ? `<p class="rt-lecon"><span>Ce qu'on y apprend</span> ${l.lecon}</p>` : ""}
      </div>`;

    $("grille-monstres").innerHTML = creaturesDuLieu(l).map(carteMonstre).join("");
  }

  $("grille-monstres").addEventListener("click", (e) => {
    const b = e.target.closest("[data-monstre]");
    if (!b) return;
    lancerCombat(b.dataset.monstre);
  });

  $("btn-retour-carte").addEventListener("click", () => { rendreCarte(); montrer("ecran-carte"); });

  /* ---------- Écran 4 : combat ---------- */
  function barre(el, txt, pv, pvMax) {
    el.style.width = Math.max(0, pv / pvMax * 100) + "%";
    txt.textContent = pv + " / " + pvMax + " PV";
  }

  function ligne(html, classe) {
    const j = $("journal");
    const p = document.createElement("p");
    p.className = "jl " + (classe || "");
    p.innerHTML = html;
    j.appendChild(p);
    j.scrollTop = j.scrollHeight;
  }

  function secouer(id) {
    const el = $(id);
    el.classList.remove("touche");
    void el.offsetWidth;      // force le redémarrage de l'animation
    el.classList.add("touche");
  }

  let partie = null;
  const tombes = new Set();      // compagnons dont la chute a déjà été annoncée

  function rendreSorts() {
    const zone = $("sorts");
    if (!partie || partie.fini) { zone.innerHTML = ""; return; }

    // Le héros est à terre mais l'équipe tient encore : on ne choisit plus de
    // sort, on regarde ses compagnons finir le travail.
    if (perso.pv <= 0) {
      zone.innerHTML = `<button type="button" class="btn sorts-relais" data-sort="0">Tu es à terre — laisse ton équipe continuer</button>`;
      return;
    }

    zone.innerHTML = perso.sorts.map((sp, i) => {
      // Un sort en recharge reste affiché, éteint, avec ce qui lui reste à
      // attendre : le joueur doit pouvoir compter les tours, pas deviner.
      const reste = Combat.toursRestants(perso, sp);

      /* Le type du coup et ce qu'il vaut CONTRE CET ENNEMI-LÀ. C'est toute la
         différence avec un badge décoratif : le joueur choisit son sort en
         voyant d'avance s'il va porter ou s'écraser. */
      const cle = elementDuSort(sp, perso.element);
      const e = ELEMENTS[cle];
      const mult = cle && ennemi ? multiplicateurElement(cle, ennemi.element) : 1;
      const v = verdictElement(mult);

      return `
      <button type="button" class="sort ${sp.type}${reste ? " recharge" : ""}${v ? " " + v.cle : ""}"
              data-sort="${i}"${reste ? " disabled" : ""}
              ${e ? `style="--e:${e.couleur}"` : ""}>
        <span class="sort-nom">
          ${sp.nom}
          ${e ? `<i class="sort-elem" title="${e.nom} — ${v ? v.texte + " contre " + ennemi.nom : "sans effet particulier ici"}">${e.emoji}${
                  mult > 1 ? "<b>×1.35</b>" : mult < 1 ? "<b>×0.75</b>" : ""}</i>` : ""}
        </span>
        <span class="sort-effet">${reste ? `prêt dans ${reste} tour${reste > 1 ? "s" : ""}` : resumeSort(sp)}</span>
        <span class="sort-txt">${sp.texte}</span>
      </button>`;
    }).join("");
  }

  function rendreBoosts() {
    const ecrire = (id, c) => {
      const el = $(id);
      const actifs = Object.entries(c.boosts || {});
      el.innerHTML = actifs.length
        ? actifs.map(([st, b]) => `<span class="pastille">${LIBELLES[st]} +${Math.round(BOOST_GAIN * b.piles * 100)}%</span>`).join("")
        : "";
    };
    ecrire("boosts-joueur", partie.joueur);
    ecrire("boosts-ennemi", partie.ennemi);
    compagnonsEnJeu().forEach((c) => ecrire("boosts-" + c.classe, c));
  }

  /* Les compagnons du combat en cours — l'équipe moins le héros du joueur. */
  const compagnonsEnJeu = () => (partie ? partie.equipe.slice(1) : []);

  /* Chaque combattant a sa carte à l'écran : c'est ce qui permet de secouer le
     bon avatar et de rafraîchir la bonne barre de vie. */
  function socleDe(nom) {
    if (nom === perso.nom) return "c-joueur";
    if (ennemi && nom === ennemi.nom) return "c-ennemi";
    const c = compagnonsEnJeu().find((x) => x.nom === nom);
    return c ? "allie-" + c.classe : null;
  }

  function rendreAllies() {
    const zone = $("allies");
    const compagnons = compagnonsEnJeu();
    zone.hidden = compagnons.length === 0;
    if (!compagnons.length) { zone.innerHTML = ""; return; }

    zone.innerHTML = `<p class="allies-titre">À tes côtés</p>` + compagnons.map((c) => `
      <div class="allie combattant" id="allie-${c.classe}" style="--classe-c:${CLASSES[c.classe].couleur}">
        <div class="allie-med">${Avatars.pourClasse(c.classe)}</div>
        <div class="allie-corps">
          <div class="nom"><b>${c.nom}</b> <span class="niv-mini">niv. ${c.niveau}</span></div>
          <div class="pv-piste"><div class="pv-remplie" id="pv-${c.classe}"></div></div>
          <div class="pv-txt" id="pvtxt-${c.classe}">—</div>
          <div class="pastilles" id="boosts-${c.classe}"></div>
        </div>
      </div>`).join("");
  }

  // L'élément en pastille, à côté du nom : l'appariement doit se lire avant
  // le premier coup, pas se déduire des dégâts.
  function badgeElement(cle) {
    const e = ELEMENTS[cle];
    return e ? `<span class="badge-elem mini" style="--e:${e.couleur}" title="${e.nom} — ${e.texte}">${e.emoji}</span>` : "";
  }

  function lancerCombat(cleMonstre) {
    // L'équipement porté entre en jeu ici : il s'ajoute aux caractéristiques
    // de base pour toute la durée du combat.
    appliquerEquipement(perso);
    // Les renforcements du combat précédent ne doivent pas gonfler les PV de
    // départ : on repart d'un personnage nu, équipement mis à part.
    perso.boosts = {};
    perso.pv = Combat.stat(perso, "vitalite");
    tombes.clear();
    ennemi = creerEnnemi(cleMonstre, perso.niveau);

    $("av-joueur").innerHTML = Avatars.pourClasse(perso.classe);
    $("nom-joueur").innerHTML = `<b>${perso.nom}</b> ${badgeElement(perso.element)}`;
    $("av-ennemi").innerHTML = Avatars.pourMonstre(ennemi);
    $("nom-ennemi").innerHTML = `<b>${ennemi.nom}</b> ${badgeElement(ennemi.element)} <span class="niv-mini">niv. ${ennemi.niveau}</span>`;
    $("journal").innerHTML = "";
    $("fx").innerHTML = "";
    $("btn-suite").hidden = true;
    $("btn-suite-fiche").hidden = true;
    montrer("ecran-combat");

    const socleJoueur = $("av-joueur");
    if (typeof Perso3D !== "undefined" && Perso3D.monter(socleJoueur, perso.classe)) {
      socleJoueur.classList.add("en-3d");
    }

    // Les compagnons sont recréés à chaque combat, au niveau du joueur : ils ne
    // sont pas des personnages à entretenir, mais l'entraide mise en jeu.
    partie = Combat.ouvrir(equipeDe(perso, perso.compagnons, perso.niveau), ennemi);
    rendreAllies();
    majBarres();
    rendreBoosts();
    if (compagnonsEnJeu().length) {
      ligne(`Tu n'y vas pas seul : ${compagnonsEnJeu().map((c) => `<b>${c.nom}</b>`).join(" et ")} ${compagnonsEnJeu().length > 1 ? "combattent" : "combat"} avec toi.`, "neutre");
    }
    ligne(`<b>${partie.ouverture}</b> a l'initiative — la vitesse décide.`, "neutre");

    // L'appariement élémentaire, annoncé d'entrée : c'est une information de
    // préparation, pas une surprise à découvrir au troisième coup.
    const av = multiplicateurElement(perso.element, ennemi.element);
    if (av !== 1) {
      const e1 = ELEMENTS[perso.element], e2 = ELEMENTS[ennemi.element];
      ligne(av > 1
        ? `${e1.emoji} <b>${e1.nom}</b> domine ${e2.emoji} ${e2.nom} — tes coups portent davantage.`
        : `${e2.emoji} <b>${e2.nom}</b> domine ${e1.emoji} ${e1.nom} — tes coups s'émoussent.`,
        av > 1 ? "elem-plus" : "elem-moins");
    }
    if (Combat.stat(perso, "vitesse") >= Combat.stat(ennemi, "vitesse") * Combat.SEUIL_REJOUE) {
      ligne(`Tu es plus de ${Combat.SEUIL_REJOUE} fois plus rapide : tu rejoues à chaque tour.`, "rejoue");
    }

    // Si le joueur n'ouvre pas, les autres jouent tout de suite : le moteur
    // s'arrête de lui-même juste avant le tour du joueur. (Ne surtout pas
    // appeler `jouer()` quand c'est à lui : son premier sort partirait seul.)
    if (partie.ordre[0] !== partie.joueur) derouler(Combat.jouer(partie, 0));
    rendreSorts();
  }

  function majBarres() {
    const pvMaxJ = Combat.stat(perso, "vitalite");
    const pvMaxE = ennemi.pvMax;
    barre($("pv-joueur"), $("pvtxt-joueur"), perso.pv, pvMaxJ);
    barre($("pv-ennemi"), $("pvtxt-ennemi"), ennemi.pv, pvMaxE);
    compagnonsEnJeu().forEach((c) => {
      barre($("pv-" + c.classe), $("pvtxt-" + c.classe), c.pv, Combat.stat(c, "vitalite"));
      const carte = $("allie-" + c.classe);
      if (carte) carte.classList.toggle("terrasse", c.pv <= 0);
    });
  }

  // Un coup encaissé secoue la carte du combattant visé, quel qu'il soit.
  function secouerCible(nom) {
    const id = socleDe(nom);
    if (id && $(id)) secouer(id);
  }
  const versLeJoueur = (nom) => (ennemi && nom === ennemi.nom ? "vers-ennemi" : "vers-joueur");

  function derouler(evts) {
    evts.forEach((ev) => {
      // Toute l'équipe est à gauche : seul l'ennemi frappe vers la gauche.
      const versDroite = !ennemi || ev.acteur !== ennemi.nom;
      if (ev.sort) Effets.jouer($("fx"), ev.sort, versDroite, ev.type === "coup" || ev.type === "riposte");

      if (ev.type === "boost") {
        const quoi = ev.stats.map((x) => LIBELLES[x]).join(" et ");
        ligne(ev.plafond
          ? `<b>${ev.acteur}</b> relance <i>${ev.sort}</i> — ${quoi} déjà au maximum, durée prolongée.`
          : `<b>${ev.acteur}</b> lance <i>${ev.sort}</i> : ${quoi} en hausse.`, "boost");
      } else if (ev.type === "soin") {
        ligne(`<b>${ev.acteur}</b> récupère <b>${ev.montant}</b> PV.`, "boost");
      } else if (ev.type === "pret") {
        // Seuls les sorts du joueur méritent la ligne : c'est lui qui choisit.
        if (ev.acteur === perso.nom) ligne(`<i>${ev.sort}</i> est de nouveau prêt.`, "neutre");
      } else if (ev.type === "boostFini") {
        ligne(`L'effet sur ${LIBELLES[ev.stat]} de <b>${ev.acteur}</b> se dissipe.`, "neutre");
      } else if (ev.type === "esquive") {
        ligne(`<b>${ev.acteur}</b> esquive <i>${ev.sort}</i>.`, "esquive");
      } else if (ev.type === "rejoue") {
        ligne(`<b>${ev.acteur}</b> est bien plus rapide — il rejoue.`, "rejoue");
      } else if (ev.type === "riposte") {
        secouerCible(ev.cible);
        ligne(`<b>${ev.acteur}</b> riposte : <b>${ev.montant}</b> à ${ev.cible}.`, versLeJoueur(ev.cible));
      } else if (ev.type === "coup") {
        secouerCible(ev.cible);
        const verdict = ev.element ? verdictElement(ev.element) : null;
        ligne(`<b>${ev.acteur}</b> — <i>${ev.sort}</i> inflige <b>${ev.montant}</b> à ${ev.cible}` +
              (ev.critique ? ` <span class="crit">critique</span>` : "") +
              (verdict ? ` <span class="elem-${verdict.cle}">${verdict.texte}</span>` : ""),
              versLeJoueur(ev.cible));
        // Un compagnon à terre : le dire, sinon sa barre vide passe inaperçue.
        // On lit les PV portés par l'événement, pas ceux du personnage : à ce
        // stade il a déjà encaissé tout le tour, et on annoncerait trop tôt.
        if (ev.pvCible <= 0 && !tombes.has(ev.cible) && compagnonsEnJeu().some((c) => c.nom === ev.cible)) {
          tombes.add(ev.cible);
          ligne(`<b>${ev.cible}</b> s'effondre — l'équipe continue sans lui.`, "defaite");
        }
      }
    });
    majBarres();
    rendreBoosts();
    if (partie.fini) terminer(partie.victoire);
  }

  $("sorts").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sort]");
    if (!b || !partie || partie.fini) return;
    $("sorts").querySelectorAll(".sort").forEach((x) => { x.disabled = true; });
    derouler(Combat.jouer(partie, Number(b.dataset.sort)));
    if (!partie.fini) rendreSorts();
  });

  /* Après un combat on revient là d'où l'on vient — la région — plutôt que sur
     la fiche : enchaîner deux créatures ne doit pas demander trois clics. La
     fiche n'est proposée que lorsqu'il y a des points à répartir. */
  function reglerBoutonsFin() {
    const suite = $("btn-suite");
    const versFiche = $("btn-suite-fiche");

    suite.hidden = false;
    suite.textContent = regionCourante ? "Retour à la région" : "Continuer";
    suite.onclick = () => {
      if (regionCourante) { rendreRegion(regionCourante); montrer("ecran-region"); }
      else { montrer("ecran-fiche"); rendreFiche(); }
    };

    versFiche.hidden = !(perso.points > 0);
    versFiche.onclick = () => { montrer("ecran-fiche"); rendreFiche(); };
  }

  function terminer(victoire) {
    $("sorts").innerHTML = "";

    if (!victoire) {
      ligne(compagnonsEnJeu().length
        ? "Toute l'équipe est à terre. Aucun gain — reviens plus fort, ou mieux entouré."
        : "Tu tombes. Aucun gain — mais rien n'est perdu, retente ta chance.", "defaite");
      reglerBoutonsFin();
      return;
    }

    const gain = xpGagne(ennemi, perso.niveau);
    perso.xp += gain;
    perso.victoires++;
    ligne(`Victoire ! <b>+${gain} XP</b>`, "victoire");

    perso.vaincus = perso.vaincus || {};
    perso.vaincus[ennemi.cle] = (perso.vaincus[ennemi.cle] || 0) + 1;

    const butin = tirerButin(ennemi);
    if (butin.length) {
      ajouterAuSac(perso, butin);
      ligne("Butin : " + butin.map((o) => {
        const r = rarete(o.taux);
        return `${o.emoji} <b>${o.nom}</b>${r.cle !== "commun" ? ` <span class="tag-${r.cle}">${r.nom}</span>` : ""}`;
      }).join(", "), "butin");
    }

    if (ennemi.cle === "asablok" && !perso.asablokVaincu) {
      perso.asablokVaincu = true;
      ligne("<b>Asablok s'effondre.</b> Le royaume est libre — et c'est toi qui l'as fait.", "victoire");
    }

    while (perso.xp >= perso.xpRequis) {
      perso.xp -= perso.xpRequis;
      const gains = monterNiveau(perso);
      const detail = Object.keys(gains).map((st) => `${LIBELLES[st]} +${gains[st]}`).join(" · ");
      ligne(`<b>Niveau ${perso.niveau} !</b> ${detail} — et <b>${perso.points}</b> points à répartir.`, "niveau");
      // Un sort tous les cinq niveaux : c'est l'événement du palier, il mérite
      // sa ligne à lui plutôt que d'être noyé dans les gains de stats.
      if (perso.sortAppris) {
        ligne(`<b>Nouveau sort — ${perso.sortAppris.nom}.</b> ${perso.sortAppris.texte} <i>${resumeSort(perso.sortAppris)}</i>`, "sort-appris");
      }
    }

    sauver();
    reglerBoutonsFin();
  }

  /* ---------- Effacer ---------- */
  $("btn-effacer").addEventListener("click", () => {
    if (!confirm("Effacer définitivement ta partie ?")) return;
    try { localStorage.removeItem(SAUVEGARDE); } catch {}
    perso = null;
    montrer("ecran-classes");
  });

  /* ---------- Intro ----------
     La cinématique vit dans `cinema.js` : elle enchaîne quatre plans et rend
     la main quand elle a fini, ou dès que le joueur la passe. */

  /* ---------- Démarrage ---------- */
  async function demarrer() {
    rendreCarrousel();

    // Retour d'une connexion sociale : ?connecte=1 ou ?authErreur=...
    const params = new URLSearchParams(location.search);
    const souci = params.get("authErreur");
    if (souci || params.get("connecte")) {
      history.replaceState({}, "", location.pathname);
    }

    await Compte.rafraichir();

    if (Compte.joueur) return entrerDansLeJeu();   // déjà connecté : on enchaîne

    /* Pas de serveur de comptes ? On entre directement dans le jeu.

       Déployé en pages statiques — GitHub Pages, Cloudflare — il n'y a pas de
       serveur Node derrière : la connexion ne peut pas fonctionner. Accueillir
       un visiteur avec un formulaire grisé, c'est lui montrer une porte fermée
       avant de lui montrer le jeu. La connexion n'apparaît donc que si elle
       est réellement disponible ; sinon la partie vit dans le navigateur,
       exactement comme au double-clic sur `index.html`.

       Le retour d'une connexion sociale (`?authErreur=`) fait exception : si
       le joueur revient d'un aller-retour raté, il faut lui dire pourquoi. */
    serveurPresent = await Compte.serveurDispo();
    if (!serveurPresent && !souci) return entrerDansLeJeu();

    montrer("ecran-connexion");
    await preparerConnexion();
    if (souci) {
      const messages = {
        non_configure: "Ce mode de connexion n'est pas encore configuré.",
        refus: "Connexion annulée.",
        etat_invalide: "Session de connexion expirée, réessaie.",
        echange: "La connexion a échoué. Réessaie dans un instant."
      };
      erreurCompte(messages[souci] || "La connexion a échoué.");
    }
  }

  Cinema.intro(demarrer);
})();
