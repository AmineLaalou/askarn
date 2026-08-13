"use strict";

require("dotenv").config();

const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");

const auth = require("./routes/auth");
const oauth = require("./routes/oauth");
const sauvegarde = require("./routes/sauvegarde");

const app = express();
const PORT = process.env.PORT || 4000;
const RACINE = path.join(__dirname, "..");   // le jeu lui-même

app.use(express.json({ limit: "128kb" }));
app.use(cookieParser());

// auth.js expose des chemins fixes, oauth.js des chemins dynamiques (/:fournisseur) :
// l'ordre compte, sinon "/connexion" serait pris pour un nom de fournisseur.
app.use("/api/auth", auth);
app.use("/api/auth", oauth);
app.use("/api", sauvegarde);

app.use(express.static(RACINE));

app.listen(PORT, () => {
  console.log(`ASKARN — serveur de comptes  ->  http://localhost:${PORT}`);
});
