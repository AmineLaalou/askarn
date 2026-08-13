// ASKARN — base de données (SQLite embarqué, module natif de Node : rien à compiler)
"use strict";

const path = require("node:path");
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");

const DOSSIER = path.join(__dirname, "donnees");
if (!fs.existsSync(DOSSIER)) fs.mkdirSync(DOSSIER, { recursive: true });

const bdd = new DatabaseSync(path.join(DOSSIER, "askarn.sqlite"));

bdd.exec(`
  CREATE TABLE IF NOT EXISTS joueurs (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT UNIQUE,
    mdp_hash      TEXT,
    pseudo        TEXT NOT NULL,
    fournisseur   TEXT NOT NULL DEFAULT 'local',
    fournisseur_id TEXT,
    avatar_url    TEXT,
    cree_le       TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_joueurs_fournisseur
    ON joueurs(fournisseur, fournisseur_id) WHERE fournisseur_id IS NOT NULL;

  /* Une sauvegarde par joueur. On stocke le personnage en JSON plutôt qu'en
     colonnes : le jeu évolue vite, et une migration SQL à chaque nouvelle
     caractéristique coûterait plus cher que ce qu'elle rapporte.
     La colonne version permettra de migrer les anciennes sauvegardes si le
     format venait à changer. */
  CREATE TABLE IF NOT EXISTS sauvegardes (
    joueur_id   INTEGER PRIMARY KEY REFERENCES joueurs(id) ON DELETE CASCADE,
    perso_json  TEXT NOT NULL,
    version     INTEGER NOT NULL DEFAULT 2,
    niveau      INTEGER NOT NULL DEFAULT 1,
    victoires   INTEGER NOT NULL DEFAULT 0,
    maj_le      TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/* ---------- Joueurs ---------- */
const parEmail = (email) =>
  bdd.prepare("SELECT * FROM joueurs WHERE email = ?").get(email) || null;

const parId = (id) =>
  bdd.prepare("SELECT * FROM joueurs WHERE id = ?").get(id) || null;

const parFournisseur = (f, fid) =>
  bdd.prepare("SELECT * FROM joueurs WHERE fournisseur = ? AND fournisseur_id = ?").get(f, fid) || null;

function creerJoueurLocal({ email, mdpHash, pseudo }) {
  const info = bdd.prepare(
    "INSERT INTO joueurs (email, mdp_hash, pseudo, fournisseur) VALUES (?, ?, ?, 'local')"
  ).run(email, mdpHash, pseudo);
  return parId(Number(info.lastInsertRowid));
}

/* Connexion sociale : si l'email existe déjà en local, on relie les deux comptes
   au lieu d'en créer un doublon — sinon un joueur perdrait sa progression en
   changeant de bouton de connexion. */
function relierOuCreer({ fournisseur, fournisseurId, email, pseudo, avatarUrl }) {
  const existant = parFournisseur(fournisseur, fournisseurId);
  if (existant) return existant;

  if (email) {
    const parMail = parEmail(email);
    if (parMail) {
      bdd.prepare(
        "UPDATE joueurs SET fournisseur = ?, fournisseur_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?"
      ).run(fournisseur, fournisseurId, avatarUrl || null, parMail.id);
      return parId(parMail.id);
    }
  }

  const info = bdd.prepare(
    "INSERT INTO joueurs (email, pseudo, fournisseur, fournisseur_id, avatar_url) VALUES (?, ?, ?, ?, ?)"
  ).run(email || null, pseudo || fournisseur, fournisseur, fournisseurId, avatarUrl || null);
  return parId(Number(info.lastInsertRowid));
}

/* ---------- Sauvegardes ---------- */
function lireSauvegarde(joueurId) {
  const l = bdd.prepare("SELECT * FROM sauvegardes WHERE joueur_id = ?").get(joueurId);
  if (!l) return null;
  try {
    return { perso: JSON.parse(l.perso_json), majLe: l.maj_le, version: l.version };
  } catch {
    return null;   // sauvegarde illisible : on préfère repartir de zéro que planter
  }
}

function ecrireSauvegarde(joueurId, perso) {
  bdd.prepare(`
    INSERT INTO sauvegardes (joueur_id, perso_json, niveau, victoires, maj_le)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(joueur_id) DO UPDATE SET
      perso_json = excluded.perso_json,
      niveau     = excluded.niveau,
      victoires  = excluded.victoires,
      maj_le     = datetime('now')
  `).run(joueurId, JSON.stringify(perso), Number(perso.niveau) || 1, Number(perso.victoires) || 0);
  return lireSauvegarde(joueurId);
}

const supprimerSauvegarde = (joueurId) =>
  bdd.prepare("DELETE FROM sauvegardes WHERE joueur_id = ?").run(joueurId);

/* Classement : de quoi donner une raison de revenir, et une base saine pour
   l'application mobile plus tard. */
const classement = (n = 20) => bdd.prepare(`
  SELECT j.pseudo, j.avatar_url, s.niveau, s.victoires, s.maj_le
  FROM sauvegardes s JOIN joueurs j ON j.id = s.joueur_id
  ORDER BY s.niveau DESC, s.victoires DESC, s.maj_le ASC
  LIMIT ?
`).all(n);

module.exports = {
  bdd, parEmail, parId, parFournisseur, creerJoueurLocal, relierOuCreer,
  lireSauvegarde, ecrireSauvegarde, supprimerSauvegarde, classement
};
