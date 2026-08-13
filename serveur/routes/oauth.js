/* Connexion sociale — Google, Facebook, Instagram.

   Flux OAuth2 « Authorization Code », identique pour les trois :
     1) GET /api/auth/:fournisseur          -> écran de consentement
     2) GET /api/auth/:fournisseur/retour   -> échange du code, création de session

   Chaque fournisseur reste DÉSACTIVÉ tant que ses clés ne sont pas dans
   serveur/.env. Sans clé, le bouton est grisé côté jeu et rien ne casse. */
"use strict";

const { Router } = require("express");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const { relierOuCreer } = require("../bdd");
const { ouvrirSession } = require("../lib/session");

const routeur = Router();

const SECRET_ETAT = process.env.JWT_SECRET || "askarn-dev-a-remplacer";
const BASE = process.env.BASE_URL || "http://localhost:4000";
const RETOUR_JEU = "/";

const uriRetour = (f) => `${BASE}/api/auth/${f}/retour`;

const FOURNISSEURS = {
  google: {
    autorisation: "https://accounts.google.com/o/oauth2/v2/auth",
    jeton: "https://oauth2.googleapis.com/token",
    portee: "openid email profile",
    id: () => process.env.GOOGLE_CLIENT_ID,
    secret: () => process.env.GOOGLE_CLIENT_SECRET,
    extra: { access_type: "online", prompt: "select_account" },
    async profil(acces) {
      const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { Authorization: `Bearer ${acces}` }
      });
      if (!r.ok) throw new Error("profil google indisponible");
      const p = await r.json();
      return { id: p.sub, email: p.email || null, pseudo: p.name || p.email, avatar: p.picture || null };
    }
  },

  facebook: {
    autorisation: "https://www.facebook.com/v21.0/dialog/oauth",
    jeton: "https://graph.facebook.com/v21.0/oauth/access_token",
    portee: "email public_profile",
    id: () => process.env.FACEBOOK_CLIENT_ID,
    secret: () => process.env.FACEBOOK_CLIENT_SECRET,
    async profil(acces) {
      const r = await fetch(
        `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${encodeURIComponent(acces)}`
      );
      if (!r.ok) throw new Error("profil facebook indisponible");
      const p = await r.json();
      return { id: p.id, email: p.email || null, pseudo: p.name, avatar: (p.picture && p.picture.data && p.picture.data.url) || null };
    }
  },

  // Le plus contraignant : compte Instagram professionnel exigé côté joueur, et
  // l'ancienne « Basic Display API » est arrêtée depuis fin 2024. Les noms
  // d'endpoints Meta bougent plus souvent que ceux de Google : à revérifier
  // dans leur documentation au moment de la configuration.
  instagram: {
    autorisation: "https://www.instagram.com/oauth/authorize",
    jeton: "https://api.instagram.com/oauth/access_token",
    portee: "instagram_business_basic",
    id: () => process.env.INSTAGRAM_CLIENT_ID,
    secret: () => process.env.INSTAGRAM_CLIENT_SECRET,
    async profil(acces, charge) {
      const r = await fetch(
        `https://graph.instagram.com/${charge.user_id}?fields=id,username,name,profile_picture_url&access_token=${encodeURIComponent(acces)}`
      );
      if (!r.ok) throw new Error("profil instagram indisponible");
      const p = await r.json();
      // Instagram ne fournit pas d'email : le compte est relié par son identifiant.
      return { id: String(p.id), email: null, pseudo: p.name || p.username, avatar: p.profile_picture_url || null };
    }
  }
};

// Jeton d'état signé : empêche qu'un tiers déclenche une connexion à notre place.
const signerEtat = () => jwt.sign({ n: crypto.randomBytes(8).toString("hex") }, SECRET_ETAT, { expiresIn: "10m" });
const etatValide = (e) => { try { jwt.verify(e, SECRET_ETAT); return true; } catch { return false; } };

// Doit précéder "/:fournisseur", sinon "disponibles" serait pris pour un nom.
routeur.get("/disponibles", (req, res) => {
  res.json({
    google: Boolean(FOURNISSEURS.google.id()),
    facebook: Boolean(FOURNISSEURS.facebook.id()),
    instagram: Boolean(FOURNISSEURS.instagram.id())
  });
});

routeur.get("/:fournisseur", (req, res) => {
  const nom = req.params.fournisseur;
  const f = FOURNISSEURS[nom];
  if (!f) return res.status(404).send("Fournisseur inconnu.");
  if (!f.id()) return res.redirect(`${RETOUR_JEU}?authErreur=non_configure&f=${nom}`);

  const params = new URLSearchParams({
    client_id: f.id(),
    redirect_uri: uriRetour(nom),
    response_type: "code",
    scope: f.portee,
    state: signerEtat(),
    ...(f.extra || {})
  });
  res.redirect(`${f.autorisation}?${params}`);
});

routeur.get("/:fournisseur/retour", async (req, res) => {
  const nom = req.params.fournisseur;
  const f = FOURNISSEURS[nom];
  if (!f) return res.status(404).send("Fournisseur inconnu.");

  const { code, state, error } = req.query;
  if (error) return res.redirect(`${RETOUR_JEU}?authErreur=refus&f=${nom}`);
  if (!code || !state || !etatValide(state)) {
    return res.redirect(`${RETOUR_JEU}?authErreur=etat_invalide&f=${nom}`);
  }

  try {
    const corps = new URLSearchParams({
      client_id: f.id(), client_secret: f.secret(),
      redirect_uri: uriRetour(nom), grant_type: "authorization_code", code
    });
    const rep = await fetch(f.jeton, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: corps
    });
    if (!rep.ok) throw new Error(`échange du code refusé (${rep.status})`);
    const charge = await rep.json();
    if (!charge.access_token) throw new Error("aucun jeton d'accès reçu");

    const p = await f.profil(charge.access_token, charge);
    const joueur = relierOuCreer({
      fournisseur: nom, fournisseurId: p.id,
      email: p.email, pseudo: p.pseudo, avatarUrl: p.avatar
    });

    ouvrirSession(res, joueur);
    res.redirect(`${RETOUR_JEU}?connecte=1`);
  } catch (e) {
    console.error(`[askarn] connexion ${nom} échouée :`, e.message);
    res.redirect(`${RETOUR_JEU}?authErreur=echange&f=${nom}`);
  }
});

module.exports = routeur;
