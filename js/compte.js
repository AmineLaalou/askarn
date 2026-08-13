/* ASKARN — comptes joueurs et sauvegarde dans le cloud

   Principe : le jeu reste jouable sans compte. La sauvegarde locale
   (localStorage) est la source de vérité tant qu'on n'est pas connecté ; une
   fois connecté, elle est synchronisée avec le serveur.

   Si le serveur est absent — cas du double-clic sur index.html — toutes les
   requêtes échouent silencieusement et le jeu continue en mode hors ligne. */

const Compte = (() => {
  "use strict";

  /* Où joindre le serveur de comptes.

     Sur le web, l'adresse relative suffit : le jeu et l'API sont servis par la
     même machine. Dans l'application mobile, NON — la page tourne sur
     `capacitor://localhost` (iOS) ou `https://localhost` (Android), et « /api »
     désigne alors l'intérieur du paquet, pas ton serveur. La requête échouerait
     en silence, et le joueur ne comprendrait pas pourquoi son compte ne marche
     plus.

     Renseigne donc ici l'adresse publique du serveur — en HTTPS, iOS refuse le
     HTTP en clair — avant de fabriquer l'application. Laisser la chaîne vide
     conserve le comportement web, et le jeu reste jouable hors ligne dans tous
     les cas. */
  const SERVEUR_DISTANT = "";        // ex. "https://api.askarn.fr"

  const enPaquetNatif = location.protocol === "capacitor:" ||
                        (location.protocol === "https:" && location.hostname === "localhost");

  const API = (enPaquetNatif && SERVEUR_DISTANT ? SERVEUR_DISTANT : "") + "/api";
  let joueur = null;
  let dispo = null;        // serveur joignable ?
  const ecouteurs = [];

  const surChangement = (fn) => ecouteurs.push(fn);
  const prevenir = () => ecouteurs.forEach((fn) => fn(joueur));

  async function appel(chemin, options) {
    const r = await fetch(API + chemin, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.erreur || "Le serveur a refusé la demande.");
    return data;
  }

  /* Le serveur répond-il ? Une seule vérification, mise en cache : inutile de
     relancer la question à chaque écran quand on joue hors ligne. */
  async function serveurDispo() {
    if (dispo !== null) return dispo;
    try {
      await appel("/auth/disponibles");
      dispo = true;
    } catch {
      dispo = false;
    }
    return dispo;
  }

  async function fournisseurs() {
    try { return await appel("/auth/disponibles"); }
    catch { return { google: false, facebook: false, instagram: false }; }
  }

  async function rafraichir() {
    try {
      const d = await appel("/auth/moi");
      joueur = d.joueur || null;
    } catch {
      joueur = null;
    }
    prevenir();
    return joueur;
  }

  const inscription = async (email, mdp, pseudo) => {
    const d = await appel("/auth/inscription", { method: "POST", body: JSON.stringify({ email, mdp, pseudo }) });
    joueur = d.joueur; prevenir(); return joueur;
  };

  const connexion = async (email, mdp) => {
    const d = await appel("/auth/connexion", { method: "POST", body: JSON.stringify({ email, mdp }) });
    joueur = d.joueur; prevenir(); return joueur;
  };

  const deconnexion = async () => {
    try { await appel("/auth/deconnexion", { method: "POST" }); } catch {}
    joueur = null; prevenir();
  };

  /* ---------- Sauvegarde ---------- */
  const televerser = async (perso) => {
    if (!joueur || !perso) return false;
    try { await appel("/sauvegarde", { method: "PUT", body: JSON.stringify({ perso }) }); return true; }
    catch { return false; }   // une panne réseau ne doit jamais interrompre une partie
  };

  const telecharger = async () => {
    if (!joueur) return null;
    try { const d = await appel("/sauvegarde"); return d.sauvegarde ? d.sauvegarde.perso : null; }
    catch { return null; }
  };

  /* Arbitrage entre la partie locale et celle du cloud. On ne peut pas comparer
     des dates : la sauvegarde locale n'en porte pas. On garde donc la plus
     avancée — niveau, puis victoires — et en cas d'égalité stricte le local,
     qui est celui que le joueur a sous les yeux. */
  function plusAvancee(local, distant) {
    if (!distant) return { perso: local, source: "local" };
    if (!local) return { perso: distant, source: "cloud" };
    const score = (p) => (Number(p.niveau) || 1) * 1000 + (Number(p.victoires) || 0);
    return score(distant) > score(local)
      ? { perso: distant, source: "cloud" }
      : { perso: local, source: "local" };
  }

  const classement = async () => {
    try { const d = await appel("/classement"); return d.classement || []; }
    catch { return []; }
  };

  return {
    get joueur() { return joueur; },
    surChangement, serveurDispo, fournisseurs, rafraichir,
    inscription, connexion, deconnexion,
    televerser, telecharger, plusAvancee, classement
  };
})();
