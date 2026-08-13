/* ASKARN — héros en 3D

   Cinq personnages construits en primitives : aucun modèle à télécharger, tout
   est recolorable, et la silhouette reste lisible à petite taille. Chacun garde
   l'attribut qui l'identifiait déjà en 2D (bouclier, arc, bâton, dagues, épée),
   pour qu'on reconnaisse son héros d'un écran à l'autre.

   Une seule scène vit à la fois : les navigateurs limitent le nombre de
   contextes WebGL, et l'écran actif n'en montre jamais qu'un.

   Sans Three.js ou sans WebGL, `monter()` renvoie false et l'appelant garde la
   silhouette SVG : le jeu reste jouable hors ligne. */

const Perso3D = (() => {
  "use strict";

  const OMBRE = 0x0b0e17;

  let renderer, scene, camera, groupe, canvas, hote;
  let raf = 0, vivant = false, t0 = 0;
  let rotY = .5, rotX = 0, vY = .004, vX = 0, tient = false, dernier = null;

  function utilisable() {
    if (typeof THREE === "undefined") return false;
    try {
      const c = document.createElement("canvas");
      return Boolean(c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch { return false; }
  }

  /* ---------- Matières ---------- */
  const peau = () => new THREE.MeshStandardMaterial({ color: 0xd9b08c, roughness: .75, metalness: .05 });
  const tissu = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: .05 });
  const metal = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: .28, metalness: .85 });
  const lueur = (c) => new THREE.MeshStandardMaterial({
    color: c, emissive: c, emissiveIntensity: .9, roughness: .4, metalness: .2
  });

  const boite = (l, h, p, mat) => new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat);
  const cyl = (r1, r2, h, mat, seg = 12) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  const sph = (r, mat, seg = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), mat);
  const cone = (r, h, mat, seg = 14) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat);

  /* Corps commun. `carrure` élargit les épaules, `robe` remplace les jambes par
     une tunique évasée — c'est ce qui distingue un mage d'un guerrier de loin. */
  function corps(couleur, opts) {
    const o = opts || {};
    const g = new THREE.Group();
    const carrure = o.carrure || 1;
    const teinte = o.teinte || 0x2a3350;

    if (o.robe) {
      const robe = cyl(.34, .62, 1.25, tissu(teinte), 16);
      robe.position.y = .62;
      g.add(robe);
    } else {
      [-.19, .19].forEach((x) => {
        const jambe = cyl(.12, .1, .78, tissu(0x1c2338));
        jambe.position.set(x, .39, 0);
        g.add(jambe);
        const botte = boite(.26, .18, .34, tissu(teinte));
        botte.position.set(x, .09, .03);
        g.add(botte);
      });
    }

    const torse = boite(.62 * carrure, .72, .38, tissu(teinte));
    torse.position.y = 1.36;
    g.add(torse);

    const plastron = boite(.5 * carrure, .42, .1, metal(couleur));
    plastron.position.set(0, 1.44, .21);
    g.add(plastron);

    [-.42 * carrure, .42 * carrure].forEach((x) => {
      const epaule = sph(.17, metal(couleur), 12);
      epaule.position.set(x, 1.62, 0);
      g.add(epaule);
      const bras = cyl(.09, .08, .58, tissu(teinte));
      bras.position.set(x * 1.02, 1.24, 0);
      g.add(bras);
      const main = sph(.1, peau(), 10);
      main.position.set(x * 1.02, .93, 0);
      g.add(main);
    });

    const cou = cyl(.09, .09, .12, peau(), 10);
    cou.position.y = 1.78;
    const tete = sph(.26, peau());
    tete.position.y = 2.02;
    g.add(cou, tete);

    // Deux yeux lumineux : à petite taille, c'est ce qui donne vie au personnage.
    [-.1, .1].forEach((x) => {
      const oeil = sph(.035, lueur(0xffffff), 8);
      oeil.position.set(x, 2.05, .23);
      g.add(oeil);
    });

    g.userData.tete = tete;
    return g;
  }

  /* ---------- Les cinq héros ---------- */
  const HEROS = {
    // Amaron — large, casqué, bouclier au bras
    amaron(c) {
      const g = corps(c, { carrure: 1.3, teinte: 0x243252 });
      const casque = sph(.29, metal(c), 14);
      casque.position.y = 2.06;
      casque.scale.set(1, .9, 1);
      const visiere = boite(.42, .1, .12, metal(0x1a2135));
      visiere.position.set(0, 2.02, .22);
      [-.16, .16].forEach((x) => {
        const corne = cone(.07, .3, metal(c), 10);
        corne.position.set(x, 2.28, 0);
        corne.rotation.z = x > 0 ? -.5 : .5;
        g.add(corne);
      });
      const bouclier = cyl(.46, .46, .09, metal(c), 6);
      bouclier.rotation.set(Math.PI / 2, 0, 0);
      bouclier.position.set(-.72, 1.28, .22);
      const emblème = cyl(.18, .18, .12, lueur(c), 6);
      emblème.rotation.set(Math.PI / 2, 0, 0);
      emblème.position.set(-.72, 1.28, .28);
      g.add(casque, visiere, bouclier, emblème);
      return g;
    },

    // Saka — élancé, arc tendu et carquois
    saka(c) {
      const g = corps(c, { carrure: .92, teinte: 0x1f3a2c });
      const capuche = cone(.3, .34, tissu(0x2c4a38), 14);
      capuche.position.y = 2.16;
      const arc = new THREE.Mesh(new THREE.TorusGeometry(.52, .035, 8, 24, Math.PI * 1.25), metal(0xb08a52));
      arc.position.set(.78, 1.3, 0);
      arc.rotation.set(0, Math.PI / 2, Math.PI * .38);
      const corde = cyl(.008, .008, 1, lueur(0xf2f5ff), 6);
      corde.position.set(.78, 1.3, 0);
      const carquois = cyl(.11, .11, .5, tissu(0x3a2a1c), 10);
      carquois.position.set(-.3, 1.5, -.24);
      carquois.rotation.x = -.4;
      [-.03, 0, .03].forEach((d, i) => {
        const fleche = cyl(.012, .012, .3, metal(c), 6);
        fleche.position.set(-.3 + d, 1.82, -.2 + i * .02);
        fleche.rotation.x = -.4;
        g.add(fleche);
      });
      g.add(capuche, arc, corde, carquois);
      return g;
    },

    // Abdi — robe longue, chapeau pointu, bâton à gemme
    abdi(c) {
      const g = corps(c, { carrure: .88, teinte: 0x2e2450, robe: true });
      const chapeau = cone(.36, .62, tissu(0x3a2c66), 16);
      chapeau.position.y = 2.4;
      const bord = cyl(.44, .44, .05, tissu(0x3a2c66), 18);
      bord.position.y = 2.12;
      const baton = cyl(.05, .05, 2.1, tissu(0x6b4f2a), 10);
      baton.position.set(.72, 1.15, 0);
      const gemme = sph(.17, lueur(c), 14);
      gemme.position.set(.72, 2.28, 0);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(.26, .022, 8, 22), lueur(c));
      halo.position.set(.72, 2.28, 0);
      halo.rotation.x = Math.PI / 2;
      g.userData.halo = halo;
      g.add(chapeau, bord, baton, gemme, halo);
      return g;
    },

    // Flask — capuche basse, cape, deux dagues
    flask(c) {
      const g = corps(c, { carrure: .9, teinte: 0x241d2e });
      const capuche = cone(.32, .42, tissu(0x140f1c), 14);
      capuche.position.y = 2.2;
      capuche.rotation.x = .12;
      const cape = cyl(.3, .5, 1.1, tissu(0x140f1c), 14, true);
      cape.position.set(0, 1.15, -.22);
      cape.rotation.x = .1;
      [-.62, .62].forEach((x, i) => {
        const lame = boite(.06, .46, .02, metal(0xe6e9f5));
        lame.position.set(x, .82, .1);
        lame.rotation.z = i ? -.5 : .5;
        const garde = boite(.16, .04, .05, metal(c));
        garde.position.set(x, 1.02, .1);
        g.add(lame, garde);
      });
      g.add(capuche, cape);
      return g;
    },

    // Rigel — armure complète, épée longue, cape
    rigel(c) {
      const g = corps(c, { carrure: 1.12, teinte: 0x2a2a3e });
      const heaume = sph(.28, metal(c), 14);
      heaume.position.y = 2.05;
      const fente = boite(.34, .05, .1, metal(0x14161f));
      fente.position.set(0, 2.05, .23);
      const cimier = boite(.05, .26, .3, lueur(c));
      cimier.position.set(0, 2.3, -.02);
      const lame = boite(.09, 1.5, .03, metal(0xe6e9f5));
      lame.position.set(.72, 1.5, 0);
      const garde = boite(.42, .07, .07, metal(c));
      garde.position.set(.72, .82, 0);
      const pommeau = sph(.08, metal(c), 10);
      pommeau.position.set(.72, .68, 0);
      const cape = cyl(.32, .52, 1.15, tissu(0x5a2130), 14, true);
      cape.position.set(0, 1.18, -.24);
      g.add(heaume, fente, cimier, lame, garde, pommeau, cape);
      return g;
    }
  };

  /* ---------- Montage ---------- */
  function monter(el, cle) {
    if (!utilisable() || !HEROS[cle] || !CLASSES[cle]) return false;
    demonter();

    hote = el;
    canvas = document.createElement("canvas");
    canvas.className = "p3d";
    hote.appendChild(canvas);

    const l = hote.clientWidth || 260, h = hote.clientHeight || 300;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(l, h);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, l / h, .1, 60);
    camera.position.set(0, 1.5, 6.2);
    camera.lookAt(0, 1.25, 0);

    const couleur = new THREE.Color(CLASSES[cle].couleur).getHex();
    scene.add(new THREE.AmbientLight(0x5a648c, .9));
    const cle1 = new THREE.PointLight(couleur, 1.6, 26); cle1.position.set(-3.4, 3.6, 4.4);
    const cle2 = new THREE.PointLight(0x9fb4ff, .9, 26); cle2.position.set(3.6, 1.4, 3.2);
    const contre = new THREE.DirectionalLight(couleur, .8); contre.position.set(0, 2, -5);
    scene.add(cle1, cle2, contre);

    // Disque au sol : ancre le personnage, sinon il flotte dans le vide.
    const sol = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 32),
      new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: .12 })
    );
    sol.rotation.x = -Math.PI / 2;
    scene.add(sol);

    groupe = HEROS[cle](couleur);
    scene.add(groupe);

    rotY = .5; rotX = 0; vY = .004; vX = 0;
    vivant = true; t0 = performance.now();
    boucle();
    brancherGestes();
    window.addEventListener("resize", redimensionner, { passive: true });
    return true;
  }

  function boucle() {
    if (!vivant) return;
    raf = requestAnimationFrame(boucle);
    const t = (performance.now() - t0) / 1000;

    if (!tient) { vY += (.004 - vY) * .03; vX *= .92; }
    rotY += vY; rotX += vX;
    rotX = Math.max(-.45, Math.min(.45, rotX));
    groupe.rotation.set(rotX, rotY, 0);

    // Respiration : une légère oscillation suffit à rendre la pose vivante.
    groupe.position.y = Math.sin(t * 1.4) * .04;
    if (groupe.userData.tete) groupe.userData.tete.position.y = 2.02 + Math.sin(t * 1.4 + .4) * .012;
    if (groupe.userData.halo) groupe.userData.halo.rotation.z += .02;

    renderer.render(scene, camera);
  }

  function brancherGestes() {
    const pos = (e) => (e.touches && e.touches[0]) ? e.touches[0] : e;
    const debut = (e) => { tient = true; dernier = { x: pos(e).clientX, y: pos(e).clientY }; hote.classList.add("p3d-tient"); };
    const bouge = (e) => {
      if (!tient || !dernier) return;
      const p = pos(e);
      vY = (p.clientX - dernier.x) * .008;
      vX = (p.clientY - dernier.y) * .005;
      dernier = { x: p.clientX, y: p.clientY };
      if (e.cancelable) e.preventDefault();
    };
    const fin = () => { tient = false; dernier = null; hote.classList.remove("p3d-tient"); };

    hote.addEventListener("mousedown", debut);
    window.addEventListener("mousemove", bouge);
    window.addEventListener("mouseup", fin);
    hote.addEventListener("touchstart", debut, { passive: true });
    hote.addEventListener("touchmove", bouge, { passive: false });
    hote.addEventListener("touchend", fin);
    hote._p3d = { bouge, fin };
  }

  function redimensionner() {
    if (!vivant || !hote) return;
    const l = hote.clientWidth || 260, h = hote.clientHeight || 300;
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
    renderer.setSize(l, h);
  }

  function demonter() {
    if (!vivant) return;
    vivant = false;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", redimensionner);
    if (hote && hote._p3d) {
      window.removeEventListener("mousemove", hote._p3d.bouge);
      window.removeEventListener("mouseup", hote._p3d.fin);
      delete hote._p3d;
    }
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
    });
    renderer.dispose();
    if (canvas) canvas.remove();
    hote = canvas = groupe = null;
  }

  // Petite pose figée pour l'arène : un rendu unique, sans boucle d'animation.
  function connait(cle) { return Boolean(HEROS[cle]); }

  return { monter, demonter, connait, utilisable };
})();
