// Inscription et connexion par email + mot de passe.
"use strict";

const { Router } = require("express");
const bcrypt = require("bcryptjs");
const { parEmail, parId, creerJoueurLocal } = require("../bdd");
const { ouvrirSession, fermerSession, lireJoueurId, joueurPublic } = require("../lib/session");

const routeur = Router();

const emailValide = (e) => typeof e === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

routeur.post("/inscription", (req, res) => {
  const { email, mdp, pseudo } = req.body || {};

  if (!emailValide(email)) return res.status(400).json({ erreur: "Adresse email invalide." });
  if (typeof mdp !== "string" || mdp.length < 8) {
    return res.status(400).json({ erreur: "Le mot de passe doit faire au moins 8 caractères." });
  }
  if (typeof pseudo !== "string" || pseudo.trim().length < 2) {
    return res.status(400).json({ erreur: "Choisis un pseudo d'au moins 2 caractères." });
  }
  if (parEmail(email.trim().toLowerCase())) {
    return res.status(409).json({ erreur: "Un compte existe déjà avec cette adresse." });
  }

  const joueur = creerJoueurLocal({
    email: email.trim().toLowerCase(),
    mdpHash: bcrypt.hashSync(mdp, 10),
    pseudo: pseudo.trim().slice(0, 40)
  });

  const jeton = ouvrirSession(res, joueur);
  res.status(201).json({ joueur: joueurPublic(joueur), jeton });
});

routeur.post("/connexion", (req, res) => {
  const { email, mdp } = req.body || {};
  const joueur = emailValide(email) ? parEmail(email.trim().toLowerCase()) : null;

  // Même message dans les deux cas : préciser lequel des deux est faux
  // indiquerait à un attaquant quelles adresses existent.
  const echec = () => res.status(401).json({ erreur: "Email ou mot de passe incorrect." });
  if (!joueur || !joueur.mdp_hash) return echec();
  if (!bcrypt.compareSync(String(mdp || ""), joueur.mdp_hash)) return echec();

  const jeton = ouvrirSession(res, joueur);
  res.json({ joueur: joueurPublic(joueur), jeton });
});

routeur.post("/deconnexion", (req, res) => {
  fermerSession(res);
  res.json({ ok: true });
});

routeur.get("/moi", (req, res) => {
  const id = lireJoueurId(req);
  const joueur = id ? parId(id) : null;
  if (!joueur) return res.status(401).json({ joueur: null });
  res.json({ joueur: joueurPublic(joueur) });
});

module.exports = routeur;
