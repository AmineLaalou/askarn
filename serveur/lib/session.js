// Session : cookie JWT httpOnly — jamais lisible en JavaScript côté navigateur,
// ce qui met le jeton hors de portée d'un script injecté.
"use strict";

const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "askarn-dev-a-remplacer";
if (!process.env.JWT_SECRET) {
  console.warn("[askarn] JWT_SECRET absent de .env — clé de développement utilisée, à ne jamais garder en ligne.");
}

const NOM = "askarn_session";
const DUREE_MS = 90 * 24 * 60 * 60 * 1000;   // 90 jours : un joueur ne se reconnecte pas toutes les semaines

function ouvrirSession(res, joueur) {
  const jeton = jwt.sign({ sub: joueur.id }, SECRET, { expiresIn: "90d" });
  res.cookie(NOM, jeton, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: DUREE_MS,
    path: "/"
  });
  return jeton;
}

const fermerSession = (res) => res.clearCookie(NOM, { path: "/" });

function lireJoueurId(req) {
  // Le cookie sert au web ; l'en-tête Bearer servira à l'application mobile,
  // qui n'a pas de cookies partagés avec le navigateur.
  const entete = req.get("authorization");
  const jeton = (entete && entete.startsWith("Bearer ") ? entete.slice(7) : null)
    || (req.cookies && req.cookies[NOM]);
  if (!jeton) return null;
  try {
    return jwt.verify(jeton, SECRET).sub;
  } catch {
    return null;
  }
}

function exigerJoueur(req, res, suite) {
  const id = lireJoueurId(req);
  if (!id) return res.status(401).json({ erreur: "Connexion requise." });
  req.joueurId = id;
  suite();
}

// Ce qu'on accepte de renvoyer au client : jamais le hash du mot de passe.
const joueurPublic = (j) => ({
  id: j.id, email: j.email, pseudo: j.pseudo,
  fournisseur: j.fournisseur, avatarUrl: j.avatar_url
});

module.exports = { ouvrirSession, fermerSession, lireJoueurId, exigerJoueur, joueurPublic, NOM };
