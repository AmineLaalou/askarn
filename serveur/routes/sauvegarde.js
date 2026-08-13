// Sauvegarde dans le cloud : le personnage suit le joueur d'un appareil à l'autre.
"use strict";

const { Router } = require("express");
const { lireSauvegarde, ecrireSauvegarde, supprimerSauvegarde, classement } = require("../bdd");
const { exigerJoueur } = require("../lib/session");

const routeur = Router();

/* Le serveur ne fait pas confiance au client sur la forme du personnage, mais
   il n'a pas non plus à connaître les règles du jeu : on vérifie donc la
   structure et des bornes larges, pas l'équilibrage. */
function persoValide(p) {
  if (!p || typeof p !== "object") return "Personnage manquant.";
  if (typeof p.classe !== "string" || p.classe.length > 20) return "Classe invalide.";
  if (!Number.isFinite(p.niveau) || p.niveau < 1 || p.niveau > 999) return "Niveau invalide.";
  if (!p.stats || typeof p.stats !== "object") return "Caractéristiques manquantes.";
  const trop = Object.values(p.stats).some((v) => !Number.isFinite(v) || v < 0 || v > 100000);
  if (trop) return "Caractéristiques hors limites.";
  if (JSON.stringify(p).length > 60000) return "Sauvegarde trop volumineuse.";
  return null;
}

routeur.get("/sauvegarde", exigerJoueur, (req, res) => {
  res.json({ sauvegarde: lireSauvegarde(req.joueurId) });
});

routeur.put("/sauvegarde", exigerJoueur, (req, res) => {
  const perso = req.body && req.body.perso;
  const souci = persoValide(perso);
  if (souci) return res.status(400).json({ erreur: souci });

  const enregistree = ecrireSauvegarde(req.joueurId, perso);
  res.json({ ok: true, sauvegarde: enregistree });
});

routeur.delete("/sauvegarde", exigerJoueur, (req, res) => {
  supprimerSauvegarde(req.joueurId);
  res.json({ ok: true });
});

// Ouvert à tous : un classement n'a d'intérêt que si on peut le regarder
// avant de se créer un compte.
routeur.get("/classement", (req, res) => {
  res.json({ classement: classement(20) });
});

module.exports = routeur;
