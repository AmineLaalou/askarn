# ASKARN

> *Qui vaincra Asablok, le roi des dragons ?*

Petit jeu de rôle au tour par tour, jouable dans le navigateur. Aucune
installation, aucune dépendance : **double-clique sur `index.html`**.

## Le principe

Tu choisis une classe parmi cinq, tu reçois un personnage de niveau 1 dont les
caractéristiques sont tirées au sort dans une fourchette propre à sa classe —
deux personnages ne sont jamais identiques — puis tu affrontes des créatures
pour gagner de l'expérience et monter en niveau.

## Les cinq éléments

Chaque combattant — héros comme créature — appartient à un élément, et les
cinq forment un cycle fermé :

> **feu → herbe → terre → électrique → vent → feu**

« A bat B » veut dire deux choses à la fois : A frappe B plus fort (**×1.35**),
et B frappe A moins fort (**×0.75**). Une seule relation à retenir, qui se lit
dans les deux sens — c'est ce qui rend le cycle mémorisable après deux combats
au lieu d'exiger un tableau de vingt-cinq cases.

| Héros | Élément | Ce que ça change |
|---|---|---|
| Rigel | 🌿 Herbe | domine la Terre, souffre du Feu |
| Amaron | 🪨 Terre | domine l'Électrique, souffre de l'Herbe |
| Saka | 🌪️ Vent | domine le Feu, souffre de l'Électrique |
| Abdi | 🔥 Feu | domine l'Herbe, souffre du Vent |
| Flask | ⚡ Électrique | domine le Vent, souffre de la Terre |

### Chaque attaque a son type

Comme chez Pokémon, un coup a son propre type — et ce type n'est pas décidé au
hasard : **il se lit dans la caractéristique qui porte le coup**.

| La caractéristique qui frappe | Le type du coup |
|---|---|
| défense, force | 🪨 Terre |
| agilité, vitesse | 🌪️ Vent |
| chance | ⚡ Électrique |
| intelligence | 🔥 Feu |
| sagesse | 🌿 Herbe |

On prend la caractéristique au plus fort coefficient. La force étant du muscle
sans couleur, dès qu'une autre pèse au moins un quart de la force, c'est elle
qui donne le ton ; un coup de force pure prend l'élément de son lanceur. Un
sort peut forcer son type quand son nom l'impose — une « Frappe éclair » ne
peut pas être du vent, quoi qu'en disent ses chiffres.

Ce que ça donne :

| Héros | Types couverts par son grimoire |
|---|---|
| Rigel | herbe · vent · terre |
| Amaron | terre — **et rien d'autre** |
| Saka | vent · électrique |
| Abdi | feu · herbe · électrique |
| Flask | vent · électrique |

Un mauvais appariement se répond donc **en changeant de sort**, pas en
changeant de personnage. Le tank fait exception : tous ses coups pèsent la
terre, et c'est exactement sa faiblesse — il frappe fort, il ne s'adapte pas.
Sur le bouton de chaque sort, son type et ce qu'il vaut **contre l'ennemi
présent** (×1.35, ×0.75) : on choisit en voyant d'avance si le coup va porter.

L'élément **module** le coup, il ne le décide pas : un mauvais appariement se
rattrape en jouant mieux, il ne condamne pas le combat. L'appariement est
annoncé dès l'ouverture — c'est une information de préparation, pas une
surprise à découvrir au troisième coup — et chaque coup porte son verdict :
*c'est efficace*, *ça résiste*.

Avec cinq éléments, chacun a exactement une proie et un prédateur : aucun n'est
le meilleur, aucun n'est à éviter. C'est aussi une raison de plus de s'entourer
— un compagnon bien choisi couvre l'élément qui vous domine.

## Les six caractéristiques

Règle de conception : **chacune doit changer quelque chose de visible en
combat**, sinon elle ne sert qu'à décorer la fiche.

| Caractéristique | Effet en combat |
|---|---|
| Force | dégâts infligés |
| Vitalité | points de vie maximum |
| Défense | part des dégâts absorbée à chaque coup reçu |
| Agilité | probabilité d'esquiver, et de riposter dans la foulée |
| Chance | fréquence des coups critiques |
| Vitesse | qui commence le combat, et qui rejoue |
| Intelligence | puissance de **tous** les sorts, et entame l'armure adverse |
| Sagesse | force et durée des renforcements, et sang-froid face aux critiques |

La défense suit une courbe d'atténuation : passer de 5 à 15 change beaucoup,
de 50 à 60 presque rien. Sans cela, empiler une seule caractéristique suffirait
à devenir invincible. L'intelligence et la sagesse suivent la même règle.

## Monter de niveau

Chaque niveau apporte **des gains propres à la classe** — ce qui fait qu'un tank
reste un tank même après vingt niveaux — **plus 8 points libres** à répartir
comme on veut. C'est là que se joue la personnalisation.

| Héros | Gains automatiques par niveau |
|---|---|
| **Amaron** | +14 vitalité, +3 défense, +1 force, +1 sagesse |
| **Rigel** | +9 vitalité, +2 force, +2 défense, +1 agilité, +1 sagesse |
| **Saka** | +6 vitalité, +2 force, +2 agilité, +2 chance, +2 vitesse |
| **Abdi** | +7 vitalité, +3 intelligence, +2 sagesse, +2 force, +1 chance |
| **Flask** | +5 vitalité, +3 agilité, +2 force, +2 vitesse, +2 chance |

Un point placé en vitalité en vaut 5 ; les autres valent 1.

## Le dessin des héros

Les silhouettes d'origine étaient cinq fois le même bonhomme avec un accessoire
collé à côté : on ne reconnaissait pas un héros, on lisait une étiquette.
Chacun est désormais construit à part, **autour de son élément**. Trois règles
tenues pour les cinq :

1. **La silhouette d'abord.** On doit reconnaître le personnage réduit à 34 px,
   dans le sélecteur de compagnons, en noir sur noir. C'est la découpe qui
   identifie : le colosse est un bloc, l'assassin une lame penchée, le mage un
   triangle, le tireur un arc, le chevalier une croix.
2. **L'élément est dans le corps**, pas posé dessus. Un élément qu'on peut
   détacher du personnage n'est qu'un autocollant.
3. **Trois plans** — une aura derrière, le corps, des particules devant. C'est
   ce qui donne de la profondeur à un dessin sans ombre ni perspective.

| Héros | Ce qu'on a cherché |
|---|---|
| **Rigel** 🌿 | Fer clair envahi de vert, tabard à la feuille, cape sombre. Les pousses naissent **de la lame**, et des feuilles tombent autour de lui : il garde une terre vivante, et elle le lui rend. |
| **Amaron** 🪨 | Un bloc, presque sans cou, bouclier-tour qui mange le tiers du dessin. Sa pierre est fendue et une lueur chaude sort des fissures — ce qui l'a fendu ne l'a pas éteint. De la mousse pousse dans les creux : il est là depuis longtemps. |
| **Saka** 🌪️ | Tout en diagonales : l'arc sur toute la hauteur, la jambe avancée, l'écharpe emportée. Le vent ne l'entoure pas, il le traverse — écharpe, plumes et bourrasques partent dans le même sens. |
| **Abdi** 🔥 | Un triangle : chapeau cassé vers l'avant, robe évasée, **aucune armure** — c'est le personnage le plus fragile du jeu et ça doit se voir. Le feu monte de l'intérieur de la robe, comme si quelque chose brûlait dessous depuis longtemps. |
| **Flask** ⚡ | Le seul qui n'est pas d'aplomb : tout le corps en appui vers l'avant, dagues tenues en prise inversée. Presque pas de couleur, et des arcs bleus qui claquent **par à-coups** — jamais en rythme. Le regard est la seule chose lumineuse. |

Le dessin vit dans `avatars.js`, le mouvement dans la feuille de style : les
braises montent, les feuilles tombent, les cailloux flottent, le vent file, la
foudre clignote sans prévenir. Tout se coupe avec `prefers-reduced-motion`.

## Les héros en 3D

Chaque héros est modélisé en volume, à partir de primitives — aucun fichier à
télécharger, tout est recolorable, et la silhouette reste lisible en petit.
On peut le **faire tourner au doigt ou à la souris** sur l'écran de choix comme
sur sa fiche. Chacun garde l'attribut qui l'identifiait déjà : bouclier et
heaume à cornes pour Amaron, arc et carquois pour Saka, chapeau pointu et bâton
à gemme pour Abdi, capuche et deux dagues pour Flask, épée longue et cape pour
Rigel.

Trois détails font vivre la pose : une respiration lente, des yeux lumineux, et
un disque au sol qui évite au personnage de flotter dans le vide.

**Repli** : sans WebGL ou si le CDN de Three.js est injoignable, les silhouettes
SVG d'origine restent affichées et le jeu fonctionne hors ligne, comme avant.
Une seule scène 3D vit à la fois — les navigateurs limitent le nombre de
contextes WebGL simultanés.

## Choisir son héros

L'écran de choix est en **deux colonnes** : le héros à gauche, à taille fixe,
avec ses notes et le bouton pour le prendre ; tout ce qui se lit à droite.
Auparavant la silhouette occupait toute la largeur et repoussait la description
sous la ligne de flottaison — on choisissait sans avoir rien lu.

Chaque héros a une **histoire** (une centaine de mots) : on ne choisit pas un
tas de chiffres, on choisit quelqu'un. Et six **notes sur 5**, qui résument ce
que les statistiques ne disent pas :

| Note | Ce qu'elle mesure |
|---|---|
| Jouabilité | à quel point la classe pardonne les erreurs |
| Maniabilité | sa souplesse : sait-elle changer de plan en plein combat ? |
| Difficulté | ce qu'elle exige du joueur — **5 = à réserver aux habitués** |
| Attaque | la pression qu'elle met à l'adversaire |
| Défense | ce qu'elle encaisse avant de tomber |
| Sorts | ce que son grimoire apporte au-delà des coups |

|  | Rigel | Amaron | Saka | Abdi | Flask |
|---|---|---|---|---|---|
| Jouabilité | 5 | 5 | 3 | 2 | 2 |
| Maniabilité | 5 | 2 | 4 | 3 | 5 |
| Difficulté | 1 | 1 | 3 | 5 | 4 |
| Attaque | 3 | 3 | 5 | 5 | 4 |
| Défense | 4 | 5 | 2 | 1 | 1 |
| Sorts | 3 | 2 | 3 | 5 | 4 |

La difficulté est la seule note où « beaucoup » n'est pas une bonne nouvelle :
elle est affichée dans une autre couleur, sinon on lit une barre pleine comme
un atout. Ces notes sont un jugement de conception, pas un calcul — mais elles
doivent rester cohérentes avec les taux mesurés par `test-equilibrage.js`. Si
les deux se contredisent, **c'est la note qui ment**.

L'écran montre aussi les **quatre sorts appris plus tard**, en pointillés avec
leur niveau : on choisit une classe pour ce qu'elle deviendra, pas seulement
pour ce qu'elle sait au niveau 1.

## Les cinq héros

| Héros | Rôle | Ce qu'il apporte | Sa façon de jouer |
|---|---|---|---|
| **Rigel** | Chevalier | solide sur tous les terrains | le choix sûr : il gagne par la régularité |
| **Amaron** | Tank | increvable, frappe avec le poids de son armure | il prend son temps, mais il finit ses combats |
| **Saka** | Tireur | tire le premier et tire juste | il joue à distance : mieux vaut conclure vite |
| **Abdi** | Mage | les plus gros dégâts, aucune armure ne l'arrête | une puissance qui se paie : il compte sur ses sorts |
| **Flask** | Assassin | insaisissable, joue parfois deux fois par tour | il évite les coups plutôt que de les encaisser |

Aucune classe n'a de « point faible » au sens d'un défaut : chacune a une
façon de jouer, et un adversaire qui la met à l'épreuve.

## Les quatre sorts

Comme les quatre attaques d'un Pokémon : **deux qui renforcent, deux qui
frappent**. Un sort de dégâts lit des parts précises des caractéristiques du
lanceur, affichées sur son bouton — l'assassin blesse avec l'agilité, le tank
avec la défense.

| Héros | Renforcement | Renforcement | Dégâts | Dégâts |
|---|---|---|---|---|
| Amaron | Rempart | Cri de guerre | Écrasement | Choc de bouclier |
| Saka | Visée | Souffle du guetteur | Flèche perforante | Salve |
| Abdi | Focus arcanique | Barrière runique | Trait du vide | Nova |
| Flask | Ruée | Invisibilité | Tranchement | Frappe éclair |
| Rigel | Serment | Garde haute | Taillade | Estoc |

Un renforcement donne **+30 % pendant 3 tours**, cumulable deux fois. Il
s'applique toujours à la valeur *de base* : deux lancers ne s'emballent donc
jamais en spirale.

## Recharges

Un sort qui frappe plus fort que les autres ne peut pas être le seul qu'on
lance : sans contrepartie, on trouve son meilleur bouton et on le martèle
jusqu'à la fin du jeu. Ces sorts-là ont un **temps de recharge**, affiché sur le
bouton et décompté en tours *du lanceur* — un personnage lent ne voit pas ses
sorts revenir plus vite parce que l'adversaire a joué entre-temps.

Le bouton ne disparaît pas : il s'éteint et indique ce qu'il reste à attendre.
Le joueur doit pouvoir compter les tours, pas deviner. Les créatures y sont
soumises comme lui. Chaque combat repart d'un grimoire entièrement disponible.

## Un sort tous les cinq niveaux — jusqu'au centième

Aux niveaux **5, 10, 15 … 100**, le héros apprend un sort : **20 sorts appris**,
**24 en tout** par personnage, soit **120 sorts** dans le jeu. Le tableau complet
— nom, stats, type et les 24 sorts de chacun — est dans
**[GRIMOIRE.md](GRIMOIRE.md)**, *généré* depuis les fichiers du jeu par
`node outils/grimoire.js` : un tableau écrit à la main aurait menti au premier
changement d'équilibrage.

### On en emporte six

Connaître vingt-quatre sorts est une récompense ; les avoir tous sous la main
serait une punition. Vingt-quatre boutons ne tiennent pas sur un téléphone, et
surtout **on ne choisit plus rien quand on a tout**. Le héros emporte donc
**6 sorts** au combat, composés depuis son grimoire — le principe des quatre
attaques d'un Pokémon, avec deux places de plus parce que les recharges
immobilisent régulièrement la moitié de la barre.

Par défaut le jeu prend les six derniers appris, en garantissant au moins un
renforcement : une barre sans boost condamne à frapper sans jamais se préparer.

### Ce que la montée coûte

La courbe d'expérience était géométrique (×1.35 par niveau) : parfaite pour
vingt niveaux, absurde au-delà — il aurait fallu **10¹⁵ points** pour atteindre
le centième. Elle suit désormais une puissance : environ **900 combats** de 1 à
100, avec des adversaires adaptés. C'est long — c'est un jeu de rôle — mais
c'est un chemin, plus une asymptote.

### Les quatre premiers paliers

Monter de niveau ne doit pas se résumer à voir des chiffres grossir : au bout
de vingt niveaux, on ne joue déjà plus tout à fait le même personnage.

Ces sorts sont plus forts que ceux du départ et **se paient tous en recharge**
(2 à 4 tours) ; les renforcements appris touchent **trois** caractéristiques au
lieu de deux. C'est ce qui rend le grimoire intéressant : avec des recharges, il
faut tourner entre ses sorts au lieu d'en marteler un seul.

| Héros | Niveau 5 | Niveau 10 | Niveau 15 | Niveau 20 |
|---|---|---|---|---|
| Amaron | Riposte d'acier | Muraille | Séisme | Dernier rempart |
| Saka | Tir en cloche | Œil du faucon | Flèche de sang | Pluie de traits |
| Abdi | Éclat runique | Transe | Faille | Effondrement |
| Flask | Coup bas | Danse des ombres | Saignée | Exécution |
| Rigel | Bouclier levé | Bannière | Charge d'Aubefer | Jugement |

Les seize suivants, jusqu'au niveau 100, sont dans
**[GRIMOIRE.md](GRIMOIRE.md)** — avec leurs coefficients, leur percée d'armure,
leur recharge et leur type.

La liste des sorts connus est **recalculée depuis le niveau**, jamais accumulée
dans la sauvegarde : impossible de la désynchroniser, et une partie enregistrée
avant l'arrivée de ces sorts récupère aussitôt ceux que son niveau lui doit. Le
**Grimoire**, sur la fiche, montre ce qu'on connaît, ce qu'on emporte, et à quel
niveau tombe le prochain sort.

**Une limite assumée** : le jeu va au niveau 100, mais son dernier adversaire
calibré est Asablok, prévu pour le niveau 28. Les créatures ordinaires suivent
le joueur (leur puissance monte avec la sienne) ; les quatre boss, eux, sont des
rendez-vous fixes et deviennent des formalités passé la trentaine. **Le contenu
de haut niveau reste à écrire** — c'est un chantier à part, pas un oubli.

## Ce qu'on voit quand un sort part

Un sort n'est pas une icône qui clignote : c'est un enchaînement en **trois
couches**, comme un vrai coup.

1. **Le départ** — le lanceur s'allume une fraction de seconde. On sait *qui*
   agit avant même de voir ce qui arrive.
2. **Le trajet** — la forme du sort traverse l'écran en laissant une traînée.
   Sans elle, un projectile rapide n'est qu'un clignotement.
3. **L'impact** — l'éclair sur la cible, neuf éclats projetés chacun dans sa
   direction avec son retard, et une onde de choc.

Les couches sont indépendantes : un renforcement n'a que le départ et son aura,
un trait a les trois. Douze formes couvrent tous les sorts du jeu — aura, onde,
impact, charge, trait, salve, rayon, nova, voile, entaille, éclair, souffle —
et un sort inconnu retombe sur un impact générique : aucun ne reste sans retour
visuel. Tout est en DOM + CSS, sans image ni dépendance, et se nettoie seul.

## La règle de vitesse

La vitesse donne l'initiative — à égalité, l'agilité départage. Et si elle
atteint **quatre fois celle de l'adversaire**, on rejoue un tour
supplémentaire : c'est garanti, pas un jet de dés. Une caractéristique poussée
à l'extrême doit payer visiblement.

## Les terres d'Askarn

Cinq régions forment le chemin, puis quatre terres de butin s'ouvrent au bout.
Une région se **franchit** quand chacune de ses créatures est tombée au moins
une fois : on progresse en explorant, pas en répétant le monstre le plus facile.
Une porte fermée dit toujours pourquoi elle l'est.

La carte occupe **un vrai plan** (trois sur deux, jusqu'à trois quarts de
l'écran) : les cinq régions courent en zigzag sur la moitié basse, les quatre
terres de butin en bande haute, reliées par deux routes. Les neuf lieux sont
posés en pourcentage du plan — leurs coordonnées sont vérifiées pour qu'aucune
vignette n'en recouvre une autre ni ne déborde du cadre.

Sur la carte, **chaque lieu porte son propre paysage** : les fougères et les
yeux qui vous observent pour la Forêt de Jade, le cirque de roche noire et ses
flammes pour l'Arène, le clocher et sa lune pour le Village, les carapaces
empilées pour Cuicuirassé. Un nom de zone promet quelque chose — le décor doit
tenir cette promesse, et on doit reconnaître un lieu avant d'avoir lu son
étiquette. Tout est dessiné en SVG (`js/decors.js`), comme les héros : rien à
télécharger, net à toutes les tailles.

Un lieu verrouillé **garde son paysage, mais éteint** : on voit ce qu'on rate.
Le même décor sert de bandeau en haut de la région, une fois qu'on y entre.

| Région | Niveaux | Ce qu'on y trouve |
|---|---|---|
| 🌿 Forêt de Jade | 1 – 4 | Rat, Détrousseur, Sylphe |
| 🏰 Rempart des Loumilues | 4 – 8 | Golem, Sentinelle, Loumilue |
| 🔥 Arène Enflammée | 8 – 12 | Gladiateur, Salamandre, Spectre |
| ⛪ Village Saint Sifreud Nitch | 12 – 16 | Villageois possédé, Prêcheur, Guivre |
| 🏙️ Ville des Noobs | 16 – 20 | Apprenti, Marchand, Champion |

Puis les quatre terres de butin, ouvertes ensemble : **Cuicuirassé**,
**Normand Chasseurs**, **Île maléfique d'Epseinubul** et **Plaines
Irrécommensurables**. Chacune abrite un boss et enseigne une leçon précise.

## L'équipe

L'entraide, jouable en solo. Une fois l'**Arène Enflammée** franchie — avant, on
apprend à se débrouiller seul — on recrute jusqu'à **deux compagnons** parmi les
autres classes, depuis sa fiche. Ils combattent d'eux-mêmes, à **80 %** de la
puissance du héros : une aide, pas un remplaçant. Le jour où le multijoueur
arrivera, de vrais joueurs prendront simplement ces places.

Les quatre boss exigent **2 ou 3 combattants**. Ce n'est pas une barrière
artificielle et ce n'est pas un chiffre décoratif : leurs statistiques sont
calibrées pour que le combat solo soit perdu d'avance. Le jeu refuse d'engager
et dit ce qui manque, plutôt que de laisser partir au massacre.

| Boss | Terre | Équipe | Niveau visé |
|---|---|---|---|
| 🦂 Carapaçon | Cuicuirassé | 2 | 18 |
| 🐺 Le Meutier | Normand Chasseurs | 2 | 20 |
| 👁️‍🗨️ Epseinubul | Île maléfique | 3 | 24 |
| 🐲 Asablok | Plaines Irrécommensurables | 3 | 28 |

Le boss achève le plus faible — mais pas systématiquement : une fois sur trois
il frappe ailleurs. Un ciblage parfait effacerait le Mage au premier tour de
chaque combat. Un compagnon à terre est annoncé, et l'équipe continue sans lui ;
si le héros lui-même tombe, on regarde ses compagnons finir le travail.

## Progression et butin

La fiche affiche un **tableau de chasse** : les créatures déjà vaincues,
combien de fois, et ce qu'il reste à affronter. Asablok y figure comme objectif
tant qu'il n'est pas tombé.

Chaque créature laisse quelque chose : un objet garanti, et une pièce plus rare
qui se mérite. Le **Sac** classe le butin par rareté — les pièces légendaires
portent une bordure dorée et un reflet.

| Créature | Garanti | Rare |
|---|---|---|
| Rat des caves | 🐁 Poil de rat | 🪢 Queue de rat (25 %) |
| Détrousseur | 💰 Bourse volée | 🗡️ Dague ébréchée (30 %) |
| Golem d'argile | 🪨 Pierre de granite | 💎 Granite édulcoré (20 %) |
| Spectre des dunes | 🌫️ Voile spectral | 💧 Larme de brume (18 %) |
| Guivre des sables | 🟫 Écaille de guivre | 🦷 Croc de guivre (22 %) |
| Asablok | 🟥 Écaille d'Asablok | 🔥 Cœur de braise (15 %) · 👑 Couronne du roi dragon (5 %) |

## La Forge

Le butin ne pouvait pas rester un tableau de chasse : on ramassait des poils de
rat et des écailles pendant des heures sans jamais rien en faire. **Vingt-quatre
recettes** transforment maintenant ces matériaux en équipement qu'on porte et
qu'on sent en combat.

**Huit emplacements**, un objet dans chacun — c'est le choix qui compte, pas
l'accumulation : arme, casque, cape, amulette, anneau, bracelet, ceinture,
bottes. **Trois paliers** calés sur la progression du monde :

| Palier | Matériaux | Ouvert au |
|---|---|---|
| Apprenti | Forêt de Jade, Rempart | niveau 1 |
| Aguerri | Arène, Village, Ville des Noobs | niveau 8 |
| Légendaire | terres de butin et boss | niveau 16 |

Chaque recette montre **ce qui manque et qui le lâche** : une recette qu'on ne
peut pas encore faire doit donner envie d'aller chercher, pas seulement dire
non. Le Sac indique en retour, pour chaque matériau, dans combien de recettes il
entre — c'est ce qui lui manquait.

Les bonus sont volontairement modestes. Les taux de victoire ci-dessous sont
mesurés **sans équipement** : ce qu'on porte est la marge que le joueur gagne en
explorant, pas un raccourci vers la fin du jeu.

Fabriquer déclenche une **cinématique de forge** — les matériaux convergent,
l'enclume frappe, l'objet paraît dans le cadre de sa rareté avec ce qu'il
apporte. On y voit ce qu'on donne autant que ce qu'on reçoit : sans les
matériaux qui partent, l'échange ne se lit pas. Deux secondes et demie, et un
clic l'abrège.

## L'entrée en matière

Une intro doit poser une question, pas résumer le jeu. Celle-ci procède par
plans : le noir et une phrase, puis **un œil de dragon qui s'ouvre**, puis les
cinq héros qui s'allument un par un dans la couleur de leur élément, puis le
titre posé par une onde de choc. On ne montre jamais Asablok en entier — on
montre son œil, et on laisse le joueur imaginer le reste.

Neuf secondes, et le bouton « Passer » est là dès la première image : une
cinématique qu'on ne peut pas sauter devient une punition dès la deuxième
partie.

## Les adversaires

Chaque créature met une faiblesse précise à l'épreuve — c'est ce qui empêche de
jouer toujours de la même façon.

- **Rat des caves** — pour prendre ses marques.
- **Détrousseur** — rapide et chanceux, il critique souvent.
- **Golem d'argile** — armure épaisse : sans percée d'armure, les coups s'écrasent. Terrain de prédilection du Mage.
- **Spectre des dunes** — esquive et riposte : frapper fort ne suffit pas.
- **Guivre des sables** — frappe très fort et rejoue.
- **Asablok** — le roi des dragons. Il se renforce en combat et ne pardonne rien. Inatteignable avant un niveau élevé : c'est le but du jeu, pas une étape.

## Équilibrage

Le fichier `test-equilibrage.js` simule 400 combats par duel et affiche les
taux de victoire, aux niveaux 1 et 5 :

```bash
node test-equilibrage.js
```

Il simule une façon de jouer raisonnable (se renforcer d'abord, frapper
ensuite, se protéger quand la vie baisse) et a permis de corriger des défauts
réels à chaque étape : la Guivre invincible, le Mage injouable, des combats
expédiés en trois coups, **une montée de niveau qui affaiblissait le joueur**,
puis — après l'arrivée des sorts — un Golem que Rigel ne battait jamais
(0 % : aucune percée d'armure face à un ennemi qui montait sa défense de 60 %
tout en se soignant).

Il mesure aussi les **boss, seul puis en équipe**. C'est ce tableau qui a révélé
que les quatre boss, dont les statistiques ne grandissent pas avec le joueur,
étaient balayés **à 100 % en solo** au niveau où on les affronte : leur
`equipeMin` ne servait donc à rien. Après recalibrage, on perd presque toujours
seul et on l'emporte environ une fois sur deux avec l'équipe exigée. Toucher
les valeurs d'un boss sans relancer ce test, c'est casser la seule promesse
du jeu.

L'arrivée des sorts appris a demandé un **second recalibrage** : un héros de
niveau 20 avec huit sorts n'a plus rien à voir avec le même héros à quatre, et
les boss redevenaient des formalités. Deux d'entre eux ont reçu leur propre
répertoire à cette occasion — le Meutier mord à travers l'armure, Epseinubul
frappe à travers tout — parce qu'avec les sorts génériques, un tank patient les
battait seul et leur terre n'apprenait plus rien.

Une limite connue, antérieure aux compagnons : **le Mage reste la classe la plus
faible partout**, en solo comme en équipe. C'est un chantier d'équilibrage à
part entière, pas un effet de l'équipe.

Relance-le après toute modification des valeurs : c'est le garde-fou du jeu.
Il charge `elements.js` : sans lui, il mesurerait des combats sans avantage
élémentaire, c'est-à-dire un jeu qui n'existe pas. Il ne simule en revanche
**aucun équipement** — la référence est un héros nu, et la forge s'ajoute
par-dessus.

## Organisation des fichiers

```
jeux-video/
├── index.html
├── css/style.css
├── js/
│   ├── elements.js  les cinq éléments et leur cycle
│   ├── objets.js    les 8 emplacements, les 24 recettes, l'équipement
│   ├── sorts.js     les sorts : 4 au départ, 4 appris, et leurs recharges
│   ├── decors.js    le paysage de chacun des neuf lieux
│   ├── cinema.js    cinématiques d'entrée et de forge
│   ├── effets.js    animation de chaque sort, en trois couches
│   ├── classes.js   les 5 héros, leurs stats et leur progression
│   ├── combat.js    moteur de combat, tour par tour, équipe contre ennemi
│   ├── geographie.js  régions, terres de butin et conditions d'accès
│   ├── monde.js     bestiaire, mise à l'échelle, montée de niveau, compagnons
│   ├── compte.js    connexion et sauvegarde dans le cloud
│   ├── avatars.js   silhouettes SVG (repli sans WebGL)
│   ├── perso3d.js   les 5 héros modélisés en volume
│   └── jeu.js       interface, écrans et déroulement de la partie
├── outils/grimoire.js génère GRIMOIRE.md depuis les données
├── GRIMOIRE.md        le tableau des 5 héros et de leurs 120 sorts
├── outils/icones.js   génère les PNG de l'application
├── icones/            180 / 192 / 512 / 1024
├── manifest.webmanifest
├── sw.js              cache hors ligne
├── capacitor.config.json
├── test-equilibrage.js
└── README.md
```

Le combat est piloté par le joueur : il choisit un sort, le moteur avance d'un
tour et renvoie les événements produits, que l'interface affiche aussitôt.

## L'application mobile

Le jeu est une **application web installable** (PWA) : ouvert une fois, il
s'ajoute à l'écran d'accueil, se lance en plein écran sans barre d'adresse, et
fonctionne **hors ligne**. C'est aussi la base de l'application des magasins —
le même code, emballé.

Ce qui a été fait pour ça :

- `manifest.webmanifest` — nom, icônes, écran de démarrage, `standalone`,
  orientation portrait, couleur de fond.
- `sw.js` — le service worker met en cache les fichiers du jeu (cache d'abord :
  instantané, et une version figée vaut mieux qu'un écran blanc), mais **jamais
  `/api/`** : mettre en cache une sauvegarde serait le meilleur moyen de
  restaurer la partie d'hier par-dessus celle d'aujourd'hui.
- `icones/` — PNG 180 / 192 / 512 / 1024, générés par `node outils/icones.js`.
  Pas de dépendance graphique ajoutée : l'encodeur PNG tient en trente lignes
  avec le `zlib` de Node, et l'œil d'Asablok se décrit en fonctions de distance.
- L'interface tactile : zone sûre sous l'encoche, cibles de **44 px** minimum,
  pas de rebond élastique, pas de sélection de texte intempestive, actions de
  combat ramenées sous le pouce, et une mise en page dédiée au paysage.

### En faire une application App Store / Play Store

L'emballage se fait avec **Capacitor** — `capacitor.config.json` est déjà écrit
(identifiant `com.askarn.jeu`, fond `#0b0e17`, barre d'état sombre).

```bash
npm install @capacitor/cli @capacitor/core @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
npx cap sync
```

Puis `npx cap open ios` (Xcode) ou `npx cap open android` (Android Studio) pour
signer et téléverser.

**Ce que je ne peux pas faire à ta place**, et qui reste à ta charge : la
construction et la signature demandent Xcode sur macOS pour iOS, un compte
Apple Developer (99 $/an) et un compte Google Play (25 $ une fois). Il faudra
aussi fournir les captures d'écran aux formats demandés, une politique de
confidentialité (obligatoire dès qu'il y a des comptes) et remplir le
questionnaire de confidentialité — le jeu collecte email et pseudo dès que le
serveur de comptes est activé.

Enfin : `serveur/` doit être **hébergé quelque part** (pas en localhost) pour
que les comptes fonctionnent depuis un téléphone, et l'URL renseignée dans
`js/compte.js`. Sans cela l'application marche très bien, mais en local
uniquement — ce qui reste un mode de jeu valable, prévu depuis le début.

## Comptes et sauvegarde dans le cloud

Le jeu reste **jouable sans compte** : double-clic sur `index.html`, la partie
vit dans le navigateur. C'était la condition pour ne pas casser l'usage hors
ligne.

Un écran de connexion s'affiche après la cinématique, avec **email + mot de
passe** et **Google / Facebook / Instagram**. Une fois connecté, la progression
monte automatiquement dans le cloud et se retrouve sur n'importe quel appareil.
Le bouton « Jouer sans compte » reste toujours disponible.

### Lancer le serveur de comptes

```bash
cd serveur
npm install
npm start
```

Le jeu est alors servi sur **http://localhost:4000** (et non plus par
double-clic, sinon les comptes ne peuvent pas fonctionner).

### Connexion sociale

Les trois boutons restent **grisés tant que leurs clés ne sont pas
renseignées** dans `serveur/.env` — la marche à suivre complète pour Google,
Facebook et Instagram est dans `serveur/.env.example`. Rien ne casse sans elles.

Instagram est le plus contraignant : il exige un compte **professionnel** côté
joueur, et l'ancienne « Basic Display API » est arrêtée depuis fin 2024.

### Arbitrage entre la partie locale et le cloud

Impossible de comparer les dates : la sauvegarde locale n'en porte pas. On garde
donc **la plus avancée** — niveau d'abord, victoires ensuite — et à égalité
stricte celle de l'appareil, qui est celle que le joueur a sous les yeux.

### Base de données

SQLite (module natif de Node, rien à compiler), dans `serveur/donnees/`.

- **joueurs** — email, mot de passe haché (bcrypt), pseudo, fournisseur
- **sauvegardes** — une par joueur, personnage en JSON avec un numéro de
  version pour permettre une migration si le format change

Le personnage est stocké en JSON plutôt qu'éclaté en colonnes : le jeu évolue
vite, et une migration SQL à chaque nouvelle caractéristique coûterait plus
cher qu'elle ne rapporte.

Le serveur ne fait pas confiance au client — il refuse une sauvegarde aux
caractéristiques aberrantes ou trop volumineuse — mais il n'a pas à connaître
les règles du jeu : il vérifie la structure, pas l'équilibrage.

### Vers une application mobile

La session accepte **aussi bien un cookie qu'un en-tête `Authorization:
Bearer`**. Le web utilise le cookie ; une application mobile, qui ne partage
pas les cookies du navigateur, utilisera le jeton renvoyé à la connexion. Une
route `/api/classement` est déjà en place.

## Sauvegarde

La partie est enregistrée dans le navigateur (`localStorage`, clé `askarn_v2`). Elle est donc
propre à ce navigateur et à cet appareil. Le bouton « Effacer ma partie » en bas
de page la supprime.
