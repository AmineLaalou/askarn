/* ASKARN — grimoire

   Quatre sorts par classe, comme les quatre attaques d'un Pokémon :
   deux qui renforcent, deux qui frappent. Le choix de l'ordre fait le combat —
   monter sa défense au bon moment vaut souvent mieux qu'un coup de plus.

   Un sort de dégâts lit les caractéristiques du lanceur selon des parts
   explicites : « 20% force + 40% agilité » se lit directement dans `degats`.
   Ces parts sont affichées au joueur, pour qu'il comprenne pourquoi son
   assassin frappe fort avec l'agilité et son tank avec la défense.

   Un boost ajoute une fraction de la valeur DE BASE de la stat (jamais de la
   valeur déjà boostée) : deux lancers ne s'emballent donc pas en spirale. */

const BOOST_DUREE = 3;      // tours
const BOOST_GAIN = .30;     // +30 % de la valeur de base
const BOOST_MAX = 2;        // cumulable deux fois, pas plus

/* Temps de recharge — `recharge: n` sur un sort.

   Un sort qui frappe plus fort que les autres ne peut pas être le seul qu'on
   lance : sans contrepartie, le joueur trouve son meilleur bouton et le
   martèle jusqu'à la fin du jeu. La recharge est cette contrepartie, et elle
   est lisible : le bouton affiche le nombre de tours qui restent.

   C'est aussi ce qui donne un sens aux sorts appris en montant de niveau —
   un grimoire de huit sorts n'a d'intérêt que si l'on doit tourner entre eux. */

const SORTS = {
  /* ---------- AMARON — le Tank ---------- */
  amaron: [
    {
      nom: "Rempart", type: "boost", cible: ["defense", "vitalite"],
      texte: "Se referme derrière son bouclier. Défense et vitalité montent."
    },
    {
      nom: "Cri de guerre", type: "boost", cible: ["force", "defense"],
      texte: "Un rugissement qui raffermit la garde et le bras."
    },
    {
      nom: "Écrasement", type: "degats", degats: { force: .7, defense: .2 },
      texte: "Fait porter tout le poids de l'armure dans le coup.", recharge: 2
    },
    {
      nom: "Choc de bouclier", type: "degats", degats: { defense: .6 },
      texte: "Frappe avec le bouclier : plus il est lourd, plus ça fait mal."
    }
  ],

  /* ---------- SAKA — le Tireur ---------- */
  saka: [
    {
      nom: "Visée", type: "boost", cible: ["chance", "agilite"],
      texte: "Retient son souffle. Les coups critiques deviennent fréquents."
    },
    {
      nom: "Souffle du guetteur", type: "boost", cible: ["vitesse", "force"],
      texte: "Se replace et tend la corde. Vitesse et force montent."
    },
    {
      nom: "Flèche perforante", type: "degats", degats: { force: .7, chance: .2 },
      texte: "Un trait lourd, tiré à pleine tension.", perceArmure: .3, recharge: 2
    },
    {
      nom: "Salve", type: "degats", degats: { agilite: .5, vitesse: .5 },
      texte: "Trois flèches coup sur coup : la vitesse fait les dégâts."
    }
  ],

  /* ---------- ABDI — le Mage ---------- */
  abdi: [
    {
      nom: "Focus arcanique", type: "boost", cible: ["force", "chance"],
      texte: "Concentre le flux. La puissance brute et la précision montent."
    },
    {
      nom: "Barrière runique", type: "boost", cible: ["defense", "vitalite"],
      texte: "Trace un cercle de runes qui absorbe une partie des coups."
    },
    {
      nom: "Trait du vide", type: "degats", degats: { force: 1.1 },
      texte: "Ignore l'essentiel de l'armure adverse.", perceArmure: .6, recharge: 2
    },
    {
      nom: "Nova", type: "degats", degats: { force: .6, chance: .4 },
      texte: "Une déflagration large, capricieuse mais dévastatrice.", element: "feu"
    }
  ],

  /* ---------- FLASK — l'Assassin ---------- */
  flask: [
    {
      nom: "Ruée", type: "boost", cible: ["vitesse", "agilite"],
      texte: "Disparaît puis resurgit. Vitesse et agilité montent."
    },
    {
      nom: "Invisibilité", type: "boost", cible: ["force", "chance"],
      texte: "Se fond dans l'ombre pour préparer un coup décisif."
    },
    {
      nom: "Tranchement", type: "degats", degats: { force: .2, agilite: .4 },
      texte: "Une entaille rapide : c'est la précision qui blesse, pas la force."
    },
    {
      nom: "Frappe éclair", type: "degats", degats: { agilite: .8 },
      texte: "Trop rapide pour être vue.", element: "electrique", perceArmure: .45, recharge: 2
    }
  ],

  /* ---------- RIGEL — le Chevalier ---------- */
  rigel: [
    {
      nom: "Serment", type: "boost", cible: ["force", "defense"],
      texte: "Jure sur sa lame. Le bras et la garde se raffermissent."
    },
    {
      nom: "Garde haute", type: "boost", cible: ["defense", "vitalite"],
      texte: "Position fermée : rien ne passe facilement."
    },
    {
      nom: "Taillade", type: "degats", degats: { force: .85 },
      texte: "Un coup franc, sans détour.", perceArmure: .15
    },
    {
      nom: "Estoc", type: "degats", degats: { force: .5, vitesse: .4 },
      texte: "Une pointe lancée dans l'élan : la vitesse ajoute au tranchant.", perceArmure: .35, recharge: 2
    }
  ]
};

/* ---------- LES SORTS QUI S'APPRENNENT ----------

   Un sort de plus tous les cinq niveaux : niveau 5, 10, 15 et 20. Monter de
   niveau ne doit pas se résumer à voir des chiffres grossir — au bout de
   vingt niveaux, on ne joue plus tout à fait le même personnage.

   Ces sorts sont plus forts que ceux du départ, et ils se paient tous en
   recharge. Les renforcements appris touchent TROIS caractéristiques au lieu
   de deux : c'est leur intérêt, et leur recharge est leur prix. */

const NIVEAU_PAR_SORT = 5;

const SORTS_APPRIS = {
  amaron: [
    {
      niveau: 5, nom: "Riposte d'acier", type: "degats", degats: { defense: .8, force: .3 },
      texte: "Retourne la force du coup reçu contre son auteur.", recharge: 2
    },
    {
      niveau: 10, nom: "Muraille", type: "boost", cible: ["defense", "vitalite", "sagesse"],
      texte: "Plante ses pieds dans le sol. Plus rien ne le déplace.", recharge: 3
    },
    {
      niveau: 15, nom: "Séisme", type: "degats", degats: { force: .9, defense: .5 },
      texte: "Frappe le sol : l'onde traverse les gardes.", element: "terre", perceArmure: .3, recharge: 3
    },
    {
      niveau: 20, nom: "Dernier rempart", type: "degats", degats: { defense: 1.2, vitalite: .05 },
      texte: "Tout ce qu'il a encaissé, rendu d'un coup.", perceArmure: .5, recharge: 4
    },

    /* Au-delà du vingtième niveau, le colosse ne change pas de nature : il
       s'enfonce. Ses coups pèsent tous la TERRE jusqu'au niveau 60, où la
       pierre finit par prendre racine et lui ouvre l'herbe. C'est le prix de
       sa puissance : il frappe plus fort que tout le monde, il s'adapte moins. */
    { niveau: 25, nom: "Poing des Brumes", type: "degats", degats: { force: 1.0, defense: .6 },
      texte: "Ce qui sort du brouillard n'a pas le temps d'être vu.", perceArmure: .25, recharge: 3 },
    { niveau: 30, nom: "Serment de pierre", type: "boost", cible: ["defense", "vitalite", "force"],
      texte: "Il jure sur ce qui ne bouge pas.", recharge: 4 },
    { niveau: 35, nom: "Écrasement total", type: "degats", degats: { force: 1.2, defense: .7 },
      texte: "Il n'y a plus rien à préserver dessous.", perceArmure: .3, recharge: 4 },
    { niveau: 40, nom: "Faille tellurique", type: "degats", degats: { defense: 1.6, force: .5 },
      texte: "Le sol s'ouvre là où il pose le pied.", perceArmure: .45, recharge: 5 },
    { niveau: 45, nom: "Marteau d'hiver", type: "degats", degats: { force: 1.4, defense: .8 },
      texte: "Le froid rend les armures cassantes. Il le sait.", perceArmure: .35, recharge: 4 },
    { niveau: 50, nom: "Inébranlable", type: "boost", cible: ["defense", "vitalite", "sagesse"],
      texte: "On a cessé d'essayer de le déplacer.", recharge: 4 },
    { niveau: 55, nom: "Onde de garde", type: "degats", degats: { defense: 1.8, sagesse: .4 },
      texte: "Sa garde renvoie ce qu'elle a encaissé.", perceArmure: .35, recharge: 5 },
    { niveau: 60, nom: "Racines de fer", type: "degats", degats: { sagesse: 1.2, defense: 1.0 },
      texte: "Il est resté si longtemps que quelque chose a poussé sous lui.", perceArmure: .4, recharge: 5 },
    { niveau: 65, nom: "Colosse éveillé", type: "boost", cible: ["force", "defense", "vitalite"],
      texte: "On ne savait pas qu'il pouvait aller plus loin.", recharge: 5 },
    { niveau: 70, nom: "Brise-montagne", type: "degats", degats: { force: 1.8, defense: 1.2 },
      texte: "La montagne était là avant lui. Plus maintenant.", perceArmure: .5, recharge: 6 },
    { niveau: 75, nom: "Poids des siècles", type: "degats", degats: { defense: 2.4, vitalite: .08 },
      texte: "Tout ce qu'il a porté, posé d'un coup sur quelqu'un d'autre.", perceArmure: .5, recharge: 6 },
    { niveau: 80, nom: "Mur du Nord", type: "degats", degats: { defense: 2.6, force: .9 },
      texte: "Le mur qu'il gardait, devenu son arme.", perceArmure: .55, recharge: 6 },
    { niveau: 85, nom: "Cœur de granit", type: "boost", cible: ["defense", "vitalite", "sagesse"],
      texte: "Il ne reste rien de tendre à l'intérieur.", recharge: 5 },
    { niveau: 90, nom: "Effondrement du monde", type: "degats", degats: { force: 2.2, defense: 1.6 },
      texte: "Il frappe le sol, et le sol emporte le reste.", perceArmure: .6, recharge: 7 },
    { niveau: 95, nom: "Veille éternelle", type: "degats", degats: { sagesse: 2.0, defense: 1.4 },
      texte: "Il a tenu si longtemps que la garde est devenue une arme.", perceArmure: .5, recharge: 6 },
    { niveau: 100, nom: "Ce qui reste debout", type: "degats", degats: { defense: 3.4, force: 1.4, vitalite: .1 },
      texte: "À la fin de l'hiver, il y avait lui, et rien d'autre.", perceArmure: .65, recharge: 8 }
  ],

  saka: [
    {
      niveau: 5, nom: "Tir en cloche", type: "degats", degats: { force: .6, vitesse: .5 },
      texte: "Un trait qui retombe derrière la garde.", perceArmure: .2, recharge: 2
    },
    {
      niveau: 10, nom: "Œil du faucon", type: "boost", cible: ["chance", "agilite", "vitesse"],
      texte: "Le monde ralentit. Chaque défaut devient visible.", recharge: 3
    },
    {
      niveau: 15, nom: "Flèche de sang", type: "degats", degats: { force: .9, chance: .5 },
      texte: "Vise le point qui saigne le plus longtemps.", perceArmure: .4, recharge: 3
    },
    {
      niveau: 20, nom: "Pluie de traits", type: "degats", degats: { agilite: .7, vitesse: .7, chance: .4 },
      texte: "Le ciel s'assombrit une seconde.", recharge: 4
    },

    /* Le tireur monte en cadence, pas en poids. Ses coups restent VENT quand
       c'est la vitesse qui les porte, ÉLECTRIQUE quand c'est la chance —
       deux registres qu'il alterne, là où le colosse n'en a qu'un. */
    { niveau: 25, nom: "Trait du guetteur", type: "degats", degats: { force: 1.0, vitesse: .6 },
      texte: "Il tire sur ce qu'il a entendu, pas sur ce qu'il voit.", perceArmure: .3, recharge: 3 },
    { niveau: 30, nom: "Souffle des Cimes", type: "boost", cible: ["vitesse", "agilite", "chance"],
      texte: "L'air des hauteurs, gardé dans les poumons.", recharge: 4 },
    { niveau: 35, nom: "Flèche du silence", type: "degats", degats: { force: 1.1, chance: .6 },
      texte: "On ne l'entend qu'après.", perceArmure: .45, recharge: 4 },
    { niveau: 40, nom: "Tir de rupture", type: "degats", degats: { vitesse: 1.4, agilite: .8 },
      texte: "La corde casse presque à chaque fois.", perceArmure: .4, recharge: 5 },
    { niveau: 45, nom: "Œil sans paupière", type: "degats", degats: { force: 1.3, chance: .8 },
      texte: "Il a arrêté de cligner il y a longtemps.", perceArmure: .5, recharge: 4 },
    { niveau: 50, nom: "Vent d'altitude", type: "boost", cible: ["agilite", "vitesse", "force"],
      texte: "Là-haut, rien ne freine.", recharge: 4 },
    { niveau: 55, nom: "Salve de fer", type: "degats", degats: { agilite: 1.2, vitesse: 1.2 },
      texte: "Six traits avant que le premier ne touche.", recharge: 5 },
    { niveau: 60, nom: "Flèche d'orage", type: "degats", degats: { chance: 1.6, force: .8 },
      texte: "Elle part avec le tonnerre et arrive avant.", perceArmure: .5, recharge: 5 },
    { niveau: 65, nom: "Regard des Cimes", type: "boost", cible: ["chance", "agilite", "vitesse"],
      texte: "Le monde ralentit assez pour qu'il choisisse où.", recharge: 5 },
    { niveau: 70, nom: "Trait qui ne rate pas", type: "degats", degats: { force: 1.8, chance: 1.0 },
      texte: "Ce n'est pas une promesse, c'est une habitude.", perceArmure: .55, recharge: 6 },
    { niveau: 75, nom: "Ouragan", type: "degats", degats: { vitesse: 2.0, agilite: 1.2 },
      texte: "Il ne vise plus : il couvre.", recharge: 6 },
    { niveau: 80, nom: "Pluie d'acier", type: "degats", degats: { agilite: 1.8, vitesse: 1.8, chance: .8 },
      texte: "Le ciel reste sombre plusieurs secondes.", recharge: 6 },
    { niveau: 85, nom: "Corde d'argent", type: "boost", cible: ["chance", "vitesse", "agilite"],
      texte: "La corde de son maître, qu'il n'avait jamais osé tendre.", recharge: 5 },
    { niveau: 90, nom: "Foudre encochée", type: "degats", degats: { chance: 2.4, force: 1.2 },
      texte: "Il a fini par encocher autre chose qu'une flèche.", perceArmure: .6, recharge: 7 },
    { niveau: 95, nom: "Le vent le porte", type: "degats", degats: { vitesse: 2.6, agilite: 1.4 },
      texte: "Il ne court plus. Il est déjà de l'autre côté.", perceArmure: .45, recharge: 6 },
    { niveau: 100, nom: "Un seul trait", type: "degats", degats: { force: 3.0, chance: 1.6 },
      texte: "Il n'en a jamais eu besoin de deux.", perceArmure: .7, recharge: 8 }
  ],

  abdi: [
    {
      niveau: 5, nom: "Éclat runique", type: "degats", degats: { force: .8, sagesse: .3 },
      texte: "Une rune qui se brise contre l'adversaire.", perceArmure: .5, recharge: 2
    },
    {
      niveau: 10, nom: "Transe", type: "boost", cible: ["force", "chance", "sagesse"],
      texte: "Ferme les yeux au milieu du combat. Tout devient plus net.", recharge: 3
    },
    {
      niveau: 15, nom: "Faille", type: "degats", degats: { force: 1.1, sagesse: .4 },
      texte: "Ouvre une déchirure là où il n'y avait rien.", element: "feu", perceArmure: .7, recharge: 3
    },
    {
      niveau: 20, nom: "Effondrement", type: "degats", degats: { force: 1.4, chance: .5 },
      texte: "Referme la déchirure sur ce qui se trouvait dedans.", perceArmure: .6, recharge: 4
    },

    /* Le mage est le seul à couvrir trois éléments d'un bout à l'autre : le
       FEU quand l'intelligence porte le sort, l'HERBE quand c'est la sagesse,
       l'ÉLECTRIQUE quand c'est la chance. C'est sa compensation — il tombe en
       deux coups, mais il a toujours la bonne réponse. */
    { niveau: 25, nom: "Braise runique", type: "degats", degats: { force: 1.0, intelligence: .6 },
      texte: "La rune ne s'éteint pas quand elle se brise.", perceArmure: .5, recharge: 3 },
    { niveau: 30, nom: "Communion du Vent Noir", type: "boost", cible: ["force", "intelligence", "sagesse"],
      texte: "Il écoute enfin ce qu'on lui propose depuis des années.", recharge: 4 },
    { niveau: 35, nom: "Ronce de cendre", type: "degats", degats: { sagesse: 1.0, force: .6 },
      texte: "Ce qui a brûlé repousse, et ça repousse en travers.", perceArmure: .5, recharge: 4 },
    { niveau: 40, nom: "Nova noire", type: "degats", degats: { force: 1.5, chance: .8 },
      texte: "Une déflagration qui prend d'abord la lumière.", recharge: 5 },
    { niveau: 45, nom: "Sceau brisé", type: "degats", degats: { intelligence: 1.4, force: .8 },
      texte: "Un des sceaux qu'on lui avait interdit d'ouvrir.", perceArmure: .6, recharge: 4 },
    { niveau: 50, nom: "Transe profonde", type: "boost", cible: ["intelligence", "chance", "sagesse"],
      texte: "Il ferme les yeux au pire moment. C'est voulu.", recharge: 4 },
    { niveau: 55, nom: "Vigne de suie", type: "degats", degats: { sagesse: 1.5, intelligence: .7 },
      texte: "Elle serre lentement, et elle a tout son temps.", perceArmure: .5, recharge: 5 },
    { niveau: 60, nom: "Orage arcanique", type: "degats", degats: { chance: 1.8, intelligence: .9 },
      texte: "Il ne choisit pas où ça tombe. Personne ne choisit.", perceArmure: .5, recharge: 5 },
    { niveau: 65, nom: "Le Vent Noir répond", type: "boost", cible: ["force", "intelligence", "chance"],
      texte: "Pour la première fois, ce n'est pas lui qui appelle.", recharge: 5 },
    { niveau: 70, nom: "Brasier", type: "degats", degats: { intelligence: 2.2, force: 1.0 },
      texte: "Il ne lance plus de sort : il ouvre une porte.", perceArmure: .65, recharge: 6 },
    { niveau: 75, nom: "Faille béante", type: "degats", degats: { force: 2.0, sagesse: 1.2 },
      texte: "La déchirure ne se referme plus toute seule.", perceArmure: .6, recharge: 6 },
    { niveau: 80, nom: "Effondrement total", type: "degats", degats: { force: 2.4, chance: 1.4 },
      texte: "Il referme la faille sur ce qui était dedans.", perceArmure: .6, recharge: 6 },
    { niveau: 85, nom: "Page interdite", type: "boost", cible: ["intelligence", "sagesse", "chance"],
      texte: "Celle qu'il avait recopiée avant qu'on brûle le livre.", recharge: 5 },
    { niveau: 90, nom: "Colonne de feu", type: "degats", degats: { intelligence: 2.8, force: 1.2 },
      texte: "Visible depuis le Rempart, dit-on.", perceArmure: .7, recharge: 7 },
    { niveau: 95, nom: "Ce qui dormait dessous", type: "degats", degats: { sagesse: 2.4, intelligence: 1.4 },
      texte: "Il n'a pas appelé ça. Ça l'a reconnu.", perceArmure: .6, recharge: 6 },
    { niveau: 100, nom: "Le dernier mot", type: "degats", degats: { intelligence: 3.4, force: 1.8 },
      texte: "Le mot qu'on lui avait interdit de prononcer. Il le prononce.", perceArmure: .75, recharge: 8 }
  ],

  flask: [
    {
      niveau: 5, nom: "Coup bas", type: "degats", degats: { agilite: .6, vitesse: .4 },
      texte: "Rien d'honorable, mais c'est efficace.", perceArmure: .3, recharge: 2
    },
    {
      niveau: 10, nom: "Danse des ombres", type: "boost", cible: ["agilite", "vitesse", "chance"],
      texte: "On ne le suit plus des yeux.", recharge: 3
    },
    {
      niveau: 15, nom: "Saignée", type: "degats", degats: { agilite: .9, force: .4 },
      texte: "Une entaille qui ne se referme pas.", perceArmure: .5, recharge: 3
    },
    {
      niveau: 20, nom: "Exécution", type: "degats", degats: { agilite: 1.2, chance: .6 },
      texte: "Il était déjà derrière lui.", element: "electrique", perceArmure: .55, recharge: 4
    },

    /* L'assassin alterne le VENT (l'agilité qui tranche) et l'ÉLECTRIQUE (la
       chance qui claque). Ses coefficients montent haut, mais il reste le plus
       fragile du jeu : ses recharges longues sont sa vraie limite. */
    { niveau: 25, nom: "Lame courbe", type: "degats", degats: { agilite: 1.0, force: .5 },
      texte: "Elle contourne la garde au lieu de la forcer.", perceArmure: .35, recharge: 3 },
    { niveau: 30, nom: "Pas de l'ombre", type: "boost", cible: ["agilite", "vitesse", "chance"],
      texte: "Il n'a jamais expliqué comment il traverse une pièce.", recharge: 4 },
    { niveau: 35, nom: "Fil de foudre", type: "degats", degats: { chance: 1.2, agilite: .8 },
      texte: "Un fil tendu entre deux toits, et de l'électricité dedans.", perceArmure: .5, recharge: 4 },
    { niveau: 40, nom: "Danse blanche", type: "degats", degats: { agilite: 1.6, vitesse: .9 },
      texte: "Trois pas, deux lames, personne ne compte pareil.", perceArmure: .45, recharge: 5 },
    { niveau: 45, nom: "Coup du silence", type: "degats", degats: { agilite: 1.4, force: .7 },
      texte: "Le bruit vient toujours trop tard.", perceArmure: .5, recharge: 4 },
    { niveau: 50, nom: "Ombre portée", type: "boost", cible: ["agilite", "chance", "vitesse"],
      texte: "La sienne ne suit plus tout à fait ses gestes.", recharge: 4 },
    { niveau: 55, nom: "Décharge", type: "degats", degats: { chance: 1.6, vitesse: .9 },
      texte: "Il touche, et quelque chose part le long du bras.", perceArmure: .5, recharge: 5 },
    { niveau: 60, nom: "Saignée profonde", type: "degats", degats: { agilite: 1.8, force: 1.0 },
      texte: "Une entaille qui ne se referme pas cette fois non plus.", perceArmure: .55, recharge: 5 },
    { niveau: 65, nom: "Rien ne le suit", type: "boost", cible: ["vitesse", "agilite", "force"],
      texte: "On a cessé d'essayer de le rattraper.", recharge: 5 },
    { niveau: 70, nom: "Foudre courte", type: "degats", degats: { chance: 2.0, agilite: 1.2 },
      texte: "Deux pas, une seconde de blanc, et c'est fini.", perceArmure: .6, recharge: 6 },
    { niveau: 75, nom: "Deux fois", type: "degats", degats: { agilite: 2.2, vitesse: 1.2 },
      texte: "Le nom qu'on lui donnait à Tanger.", perceArmure: .55, recharge: 6 },
    { niveau: 80, nom: "Exécution silencieuse", type: "degats", degats: { agilite: 2.4, chance: 1.4 },
      texte: "Personne dans la pièce n'a rien remarqué.", perceArmure: .65, recharge: 6 },
    { niveau: 85, nom: "Dette réglée", type: "boost", cible: ["chance", "agilite", "vitesse"],
      texte: "Il tient ses comptes mieux que ses promesses.", recharge: 5 },
    { niveau: 90, nom: "Orage de lames", type: "degats", degats: { chance: 2.6, agilite: 1.4 },
      texte: "Il en a plus que deux, finalement.", perceArmure: .6, recharge: 7 },
    { niveau: 95, nom: "Il était déjà là", type: "degats", degats: { agilite: 2.8, vitesse: 1.6 },
      texte: "Avant que la porte ne s'ouvre.", perceArmure: .6, recharge: 6 },
    { niveau: 100, nom: "La dernière dette", type: "degats", degats: { agilite: 3.2, chance: 2.0 },
      texte: "Celle qu'il gardait pour lui-même.", perceArmure: .7, recharge: 8 }
  ],

  rigel: [
    {
      niveau: 5, nom: "Bouclier levé", type: "degats", degats: { force: .6, defense: .4 },
      texte: "Avance derrière sa garde et frappe du plat.", recharge: 2
    },
    {
      niveau: 10, nom: "Bannière", type: "boost", cible: ["force", "defense", "vitalite"],
      texte: "Plante ses couleurs. On se bat mieux devant elles.", recharge: 3
    },
    {
      niveau: 15, nom: "Charge d'Aubefer", type: "degats", degats: { force: 1.0, vitesse: .4 },
      texte: "Prend son élan sur toute la longueur du terrain.", perceArmure: .4, recharge: 3
    },
    {
      niveau: 20, nom: "Jugement", type: "degats", degats: { force: 1.3, defense: .4 },
      texte: "Le serment prononcé au premier niveau, tenu.", perceArmure: .5, recharge: 4
    },

    /* Le chevalier est le seul dont les trois éléments viennent de son style :
       HERBE quand il frappe franc (son élément), VENT quand la vitesse porte le
       coup, TERRE quand c'est la garde. C'est la traduction de sa note de
       maniabilité : il a toujours une réponse, jamais la meilleure. */
    { niveau: 25, nom: "Taille d'Aubefer", type: "degats", degats: { force: 1.1 },
      texte: "Le coup qu'on apprend en premier, porté par vingt ans de garde.", perceArmure: .3, recharge: 3 },
    { niveau: 30, nom: "Bannière levée", type: "boost", cible: ["force", "defense", "vitalite"],
      texte: "On se bat mieux quand on voit où est le devant.", recharge: 4 },
    { niveau: 35, nom: "Percée", type: "degats", degats: { force: 1.0, vitesse: .7 },
      texte: "Il ne contourne pas : il passe au travers.", perceArmure: .5, recharge: 4 },
    { niveau: 40, nom: "Serment tenu", type: "degats", degats: { force: 1.4, defense: .7 },
      texte: "Ce qu'il avait juré au premier niveau, appliqué à la lettre.", perceArmure: .4, recharge: 5 },
    { niveau: 45, nom: "Ronce d'acier", type: "degats", degats: { sagesse: 1.0, force: 1.0 },
      texte: "L'acier d'Aubefer a toujours poussé comme du bois.", perceArmure: .45, recharge: 4 },
    { niveau: 50, nom: "Garde d'Aubefer", type: "boost", cible: ["defense", "force", "sagesse"],
      texte: "La position qu'on lui a fait tenir des nuits entières.", recharge: 4 },
    { niveau: 55, nom: "Estoc long", type: "degats", degats: { force: 1.4, vitesse: 1.0 },
      texte: "Toute la longueur du bras, plus celle de la lame.", perceArmure: .55, recharge: 5 },
    { niveau: 60, nom: "Poids du serment", type: "degats", degats: { defense: 1.8, force: 1.0 },
      texte: "Il pèse plus lourd chaque année. Il s'en sert.", perceArmure: .5, recharge: 5 },
    { niveau: 65, nom: "Le mur tient", type: "boost", cible: ["defense", "vitalite", "force"],
      texte: "Il l'a dit une fois, à l'aube, et c'est resté vrai.", recharge: 5 },
    { niveau: 70, nom: "Fauchaison", type: "degats", degats: { sagesse: 1.8, force: 1.2 },
      texte: "On récolte ce qu'on a laissé pousser derrière soi.", perceArmure: .55, recharge: 6 },
    { niveau: 75, nom: "Charge des Loumilues", type: "degats", degats: { vitesse: 2.0, force: 1.2 },
      texte: "Il leur a pris leur meilleure idée.", perceArmure: .55, recharge: 6 },
    { niveau: 80, nom: "Jugement dernier", type: "degats", degats: { force: 2.4, defense: 1.4 },
      texte: "Il ne juge pas. Il conclut.", perceArmure: .6, recharge: 6 },
    { niveau: 85, nom: "Serment d'airain", type: "boost", cible: ["force", "defense", "sagesse"],
      texte: "Le troisième fils du forgeron connaît le métal.", recharge: 5 },
    { niveau: 90, nom: "Lame verte", type: "degats", degats: { sagesse: 2.4, force: 1.4 },
      texte: "La terre qu'il défend finit par défendre avec lui.", perceArmure: .6, recharge: 7 },
    { niveau: 95, nom: "Il est encore debout", type: "degats", degats: { defense: 2.6, force: 1.6 },
      texte: "Ce qu'on dit de lui après chaque bataille.", perceArmure: .6, recharge: 6 },
    { niveau: 100, nom: "Ce qu'on lui a confié", type: "degats", degats: { force: 3.2, sagesse: 1.8 },
      texte: "Une garde, un serment, et un mur qui n'est jamais tombé.", perceArmure: .7, recharge: 8 }
  ]
};

/* Les sorts qu'un personnage connaît : ceux de sa classe, plus ceux que son
   niveau lui a ouverts. On recalcule au lieu de stocker la liste : le jour où
   un sort change de valeurs, les parties déjà enregistrées en profitent. */
function sortsDe(perso) {
  if (!perso || !SORTS[perso.classe]) return [];
  const appris = (SORTS_APPRIS[perso.classe] || []).filter((s) => perso.niveau >= s.niveau);
  return SORTS[perso.classe].concat(appris);
}

/* ---------- CE QU'ON EMPORTE AU COMBAT ----------

   Vingt-quatre sorts au niveau 100 : les connaître tous est une récompense,
   les avoir tous sous la main serait une punition. Vingt-quatre boutons ne
   tiennent pas sur un téléphone, et surtout on ne choisit plus rien quand on
   a tout.

   On en emporte donc SIX. C'est le principe des quatre attaques d'un Pokémon,
   avec deux places de plus parce qu'ici les recharges immobilisent
   régulièrement la moitié de la barre.

   Par défaut, le jeu prend les six derniers appris — ce sont les plus forts —
   en garantissant au moins un renforcement : une barre sans boost condamne le
   joueur à frapper sans jamais se préparer. Le joueur reste libre de tout
   changer depuis son grimoire. */

const SORTS_EN_COMBAT = 6;

function loadoutParDefaut(perso) {
  const connus = sortsDe(perso);
  if (connus.length <= SORTS_EN_COMBAT) return connus;

  const rang = (s) => s.niveau || 0;              // les sorts de départ valent 0
  const parPuissance = [...connus].sort((a, b) => rang(b) - rang(a));

  const choix = parPuissance.slice(0, SORTS_EN_COMBAT);
  if (!choix.some((s) => s.type === "boost")) {
    const boost = parPuissance.find((s) => s.type === "boost");
    if (boost) choix[choix.length - 1] = boost;
  }
  // Rendus dans l'ordre du grimoire : la barre ne doit pas changer d'ordre
  // d'un combat à l'autre.
  return connus.filter((s) => choix.includes(s));
}

/* Les sorts réellement emportés : le choix du joueur s'il en a fait un,
   nettoyé de ce qu'il ne connaît pas encore, et le défaut sinon. */
function sortsDeCombat(perso) {
  const connus = sortsDe(perso);
  const noms = (perso && perso.equipes) || null;
  if (!noms || !noms.length) return loadoutParDefaut(perso);

  const retenus = connus.filter((s) => noms.includes(s.nom)).slice(0, SORTS_EN_COMBAT);
  return retenus.length ? retenus : loadoutParDefaut(perso);
}

// Le prochain sort à apprendre, et à quel niveau — pour l'annoncer d'avance.
function prochainSort(perso) {
  return (SORTS_APPRIS[perso.classe] || []).find((s) => perso.niveau < s.niveau) || null;
}

// Le sort ouvert par ce niveau précis, s'il y en a un.
function sortDuNiveau(classe, niveau) {
  return (SORTS_APPRIS[classe] || []).find((s) => s.niveau === niveau) || null;
}

/* ---------- L'ÉLÉMENT D'UNE ATTAQUE ----------

   Comme chez Pokémon, un coup a son propre type — et ce type n'est pas décidé
   au hasard : il se lit dans la caractéristique qui porte le coup.

     défense, force   pèsent comme la TERRE
     agilité, vitesse filent comme le VENT
     chance           claque comme la FOUDRE
     intelligence     brûle — c'est le FEU
     sagesse          pousse lentement — c'est l'HERBE

   La règle : on prend la caractéristique au plus fort coefficient. La force
   étant du muscle sans couleur, dès qu'une autre caractéristique pèse au moins
   un quart de la force, c'est elle qui donne le ton. Un sort de force pure
   prend l'élément de son lanceur.

   Conséquence voulue : un héros dispose de plusieurs éléments dans son
   grimoire, et un mauvais appariement se répond en changeant de sort plutôt
   qu'en changeant de personnage. Le tank fait exception — tous ses coups
   pèsent la terre — et c'est exactement sa faiblesse : il frappe fort, il ne
   s'adapte pas.

   Un sort peut forcer son élément (`element`) quand son nom l'impose : une
   « Frappe éclair » ne peut pas être du vent, quoi qu'en disent ses chiffres. */

const ELEMENT_DE_STAT = {
  force: null,            // sans couleur propre : prend celle du lanceur
  defense: "terre",
  vitalite: "terre",
  agilite: "vent",
  vitesse: "vent",
  chance: "electrique",
  intelligence: "feu",
  sagesse: "herbe"
};

const SEUIL_TEINTE = .25;   // part de la force à partir de laquelle une stat colore le sort

function elementDuSort(sort, elementLanceur) {
  if (!sort || sort.type !== "degats") return null;
  if (sort.element) return sort.element;          // le nom prime sur les chiffres

  const parts = Object.entries(sort.degats || {});
  if (!parts.length) return elementLanceur || null;

  const force = (sort.degats.force || 0);
  let meilleur = null, poids = 0;
  parts.forEach(([stat, part]) => {
    if (!ELEMENT_DE_STAT[stat]) return;           // la force ne teinte pas
    if (part >= force * SEUIL_TEINTE && part > poids) { meilleur = stat; poids = part; }
  });

  return meilleur ? ELEMENT_DE_STAT[meilleur] : (elementLanceur || null);
}

/* Résumé lisible d'un sort, affiché sur son bouton.
   On montre les parts exactes : le joueur doit pouvoir anticiper. */
const LIB_STAT = {
  force: "force", vitalite: "vitalité", defense: "défense",
  agilite: "agilité", chance: "chance", vitesse: "vitesse",
  intelligence: "intelligence", sagesse: "sagesse"
};

function resumeSort(sort) {
  // La recharge fait partie du contrat du sort : elle se lit avec le reste.
  const cout = sort.recharge ? " · recharge " + sort.recharge + " tours" : "";
  if (sort.type === "boost") {
    return "+" + Math.round(BOOST_GAIN * 100) + "% " + sort.cible.map((s) => LIB_STAT[s]).join(", ")
      + " (" + BOOST_DUREE + " tours)" + cout;
  }
  const parts = Object.entries(sort.degats)
    .map(([s, part]) => Math.round(part * 100) + "% " + LIB_STAT[s]).join(" + ");
  return parts + (sort.perceArmure ? " · perce " + Math.round(sort.perceArmure * 100) + "% d'armure" : "") + cout;
}
