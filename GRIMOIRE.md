# ASKARN — les héros et leurs sorts

> Tableau **généré** par `node outils/grimoire.js` depuis les fichiers du jeu.
> Ne pas le modifier à la main : il serait faux au premier changement d'équilibrage.

Chaque héros connaît **4 sorts au niveau 1**, puis **un de plus tous les 5 niveaux** jusqu'au niveau 100 — soit **20 sorts appris**, **24 en tout**.
Il en emporte **6 au combat**, choisis dans sa fiche.

L'élément d'une attaque n'est pas décidé à la main : il se déduit de la
caractéristique qui porte le coup (défense/force → terre, agilité/vitesse →
vent, chance → électrique, intelligence → feu, sagesse → herbe).

## Vue d'ensemble

| Héros | Rôle | Type | For | Vit | Déf | Agi | Cha | Vts | Int | Sag | Sorts | Éléments couverts |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| **Rigel** | Chevalier | 🌿 Herbe | 12 | 55 | 9 | 7 | 6 | 8 | 7 | 8 | 4 + 20 = 24 | 🌿 🌪️ 🪨 |
| **Amaron** | Tank | 🪨 Terre | 9 | 78 | 15 | 4 | 4 | 5 | 4 | 11 | 4 + 20 = 24 | 🪨 🌿 |
| **Saka** | Tireur | 🌪️ Vent | 13 | 42 | 5 | 11 | 11 | 12 | 6 | 5 | 4 + 20 = 24 | ⚡ 🌪️ |
| **Abdi** | Mage | 🔥 Feu | 16 | 48 | 5 | 6 | 9 | 6 | 16 | 12 | 4 + 20 = 24 | 🔥 🌿 ⚡ |
| **Flask** | Assassin | ⚡ Électrique | 13 | 38 | 4 | 12 | 11 | 13 | 8 | 4 | 4 + 20 = 24 | 🌪️ ⚡ |

*Les caractéristiques indiquées sont les valeurs de départ moyennes ;*
*chaque personnage les tire dans une fourchette qui lui est propre.*

## Rigel — Chevalier · 🌿 Herbe

*Garde d'Aubefer.* Solide sur tous les terrains. Il frappe bien, encaisse bien, et ne se fait jamais surprendre.

| Caractéristique | For | Vit | Déf | Agi | Cha | Vts | Int | Sag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Départ | 12 | 55 | 9 | 7 | 6 | 8 | 7 | 8 |
| Par niveau | 2 | 9 | 2 | 1 | — | — | — | 1 |

| Niv. | Sort | Type | Élément | Effet |
|---:|---|---|---|---|
| 1 | Serment | renfort | — | renfort For+Déf |
| 1 | Garde haute | renfort | — | renfort Déf+Vit |
| 1 | Taillade | dégâts | 🌿 Herbe | 85% For · perce 15% |
| 1 | Estoc | dégâts | 🌪️ Vent | 50% For + 40% Vts · perce 35% · rech. 2 |
| 5 | Bouclier levé | dégâts | 🪨 Terre | 60% For + 40% Déf · rech. 2 |
| 10 | Bannière | renfort | — | renfort For+Déf+Vit · rech. 3 |
| 15 | Charge d'Aubefer | dégâts | 🌪️ Vent | 100% For + 40% Vts · perce 40% · rech. 3 |
| 20 | Jugement | dégâts | 🪨 Terre | 130% For + 40% Déf · perce 50% · rech. 4 |
| 25 | Taille d'Aubefer | dégâts | 🌿 Herbe | 110% For · perce 30% · rech. 3 |
| 30 | Bannière levée | renfort | — | renfort For+Déf+Vit · rech. 4 |
| 35 | Percée | dégâts | 🌪️ Vent | 100% For + 70% Vts · perce 50% · rech. 4 |
| 40 | Serment tenu | dégâts | 🪨 Terre | 140% For + 70% Déf · perce 40% · rech. 5 |
| 45 | Ronce d'acier | dégâts | 🌿 Herbe | 100% Sag + 100% For · perce 45% · rech. 4 |
| 50 | Garde d'Aubefer | renfort | — | renfort Déf+For+Sag · rech. 4 |
| 55 | Estoc long | dégâts | 🌪️ Vent | 140% For + 100% Vts · perce 55% · rech. 5 |
| 60 | Poids du serment | dégâts | 🪨 Terre | 180% Déf + 100% For · perce 50% · rech. 5 |
| 65 | Le mur tient | renfort | — | renfort Déf+Vit+For · rech. 5 |
| 70 | Fauchaison | dégâts | 🌿 Herbe | 180% Sag + 120% For · perce 55% · rech. 6 |
| 75 | Charge des Loumilues | dégâts | 🌪️ Vent | 200% Vts + 120% For · perce 55% · rech. 6 |
| 80 | Jugement dernier | dégâts | 🪨 Terre | 240% For + 140% Déf · perce 60% · rech. 6 |
| 85 | Serment d'airain | renfort | — | renfort For+Déf+Sag · rech. 5 |
| 90 | Lame verte | dégâts | 🌿 Herbe | 240% Sag + 140% For · perce 60% · rech. 7 |
| 95 | Il est encore debout | dégâts | 🪨 Terre | 260% Déf + 160% For · perce 60% · rech. 6 |
| 100 | Ce qu'on lui a confié | dégâts | 🌿 Herbe | 320% For + 180% Sag · perce 70% · rech. 8 |

## Amaron — Tank · 🪨 Terre

*Colosse des Brumes.* Increvable. Il sort debout des combats qui mettent les autres à terre, et frappe avec le poids de son armure.

| Caractéristique | For | Vit | Déf | Agi | Cha | Vts | Int | Sag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Départ | 9 | 78 | 15 | 4 | 4 | 5 | 4 | 11 |
| Par niveau | 1 | 14 | 3 | — | — | — | — | 1 |

| Niv. | Sort | Type | Élément | Effet |
|---:|---|---|---|---|
| 1 | Rempart | renfort | — | renfort Déf+Vit |
| 1 | Cri de guerre | renfort | — | renfort For+Déf |
| 1 | Écrasement | dégâts | 🪨 Terre | 70% For + 20% Déf · rech. 2 |
| 1 | Choc de bouclier | dégâts | 🪨 Terre | 60% Déf |
| 5 | Riposte d'acier | dégâts | 🪨 Terre | 80% Déf + 30% For · rech. 2 |
| 10 | Muraille | renfort | — | renfort Déf+Vit+Sag · rech. 3 |
| 15 | Séisme | dégâts | 🪨 Terre | 90% For + 50% Déf · perce 30% · rech. 3 |
| 20 | Dernier rempart | dégâts | 🪨 Terre | 120% Déf + 5% Vit · perce 50% · rech. 4 |
| 25 | Poing des Brumes | dégâts | 🪨 Terre | 100% For + 60% Déf · perce 25% · rech. 3 |
| 30 | Serment de pierre | renfort | — | renfort Déf+Vit+For · rech. 4 |
| 35 | Écrasement total | dégâts | 🪨 Terre | 120% For + 70% Déf · perce 30% · rech. 4 |
| 40 | Faille tellurique | dégâts | 🪨 Terre | 160% Déf + 50% For · perce 45% · rech. 5 |
| 45 | Marteau d'hiver | dégâts | 🪨 Terre | 140% For + 80% Déf · perce 35% · rech. 4 |
| 50 | Inébranlable | renfort | — | renfort Déf+Vit+Sag · rech. 4 |
| 55 | Onde de garde | dégâts | 🪨 Terre | 180% Déf + 40% Sag · perce 35% · rech. 5 |
| 60 | Racines de fer | dégâts | 🌿 Herbe | 120% Sag + 100% Déf · perce 40% · rech. 5 |
| 65 | Colosse éveillé | renfort | — | renfort For+Déf+Vit · rech. 5 |
| 70 | Brise-montagne | dégâts | 🪨 Terre | 180% For + 120% Déf · perce 50% · rech. 6 |
| 75 | Poids des siècles | dégâts | 🪨 Terre | 240% Déf + 8% Vit · perce 50% · rech. 6 |
| 80 | Mur du Nord | dégâts | 🪨 Terre | 260% Déf + 90% For · perce 55% · rech. 6 |
| 85 | Cœur de granit | renfort | — | renfort Déf+Vit+Sag · rech. 5 |
| 90 | Effondrement du monde | dégâts | 🪨 Terre | 220% For + 160% Déf · perce 60% · rech. 7 |
| 95 | Veille éternelle | dégâts | 🌿 Herbe | 200% Sag + 140% Déf · perce 50% · rech. 6 |
| 100 | Ce qui reste debout | dégâts | 🪨 Terre | 340% Déf + 140% For + 10% Vit · perce 65% · rech. 8 |

## Saka — Tireur · 🌪️ Vent

*Œil des Cimes.* Il tire le premier, et il tire juste. Les coups critiques pleuvent dès qu'il a le temps de viser.

| Caractéristique | For | Vit | Déf | Agi | Cha | Vts | Int | Sag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Départ | 13 | 42 | 5 | 11 | 11 | 12 | 6 | 5 |
| Par niveau | 2 | 6 | — | 2 | 2 | 2 | — | — |

| Niv. | Sort | Type | Élément | Effet |
|---:|---|---|---|---|
| 1 | Visée | renfort | — | renfort Cha+Agi |
| 1 | Souffle du guetteur | renfort | — | renfort Vts+For |
| 1 | Flèche perforante | dégâts | ⚡ Électrique | 70% For + 20% Cha · perce 30% · rech. 2 |
| 1 | Salve | dégâts | 🌪️ Vent | 50% Agi + 50% Vts |
| 5 | Tir en cloche | dégâts | 🌪️ Vent | 60% For + 50% Vts · perce 20% · rech. 2 |
| 10 | Œil du faucon | renfort | — | renfort Cha+Agi+Vts · rech. 3 |
| 15 | Flèche de sang | dégâts | ⚡ Électrique | 90% For + 50% Cha · perce 40% · rech. 3 |
| 20 | Pluie de traits | dégâts | 🌪️ Vent | 70% Agi + 70% Vts + 40% Cha · rech. 4 |
| 25 | Trait du guetteur | dégâts | 🌪️ Vent | 100% For + 60% Vts · perce 30% · rech. 3 |
| 30 | Souffle des Cimes | renfort | — | renfort Vts+Agi+Cha · rech. 4 |
| 35 | Flèche du silence | dégâts | ⚡ Électrique | 110% For + 60% Cha · perce 45% · rech. 4 |
| 40 | Tir de rupture | dégâts | 🌪️ Vent | 140% Vts + 80% Agi · perce 40% · rech. 5 |
| 45 | Œil sans paupière | dégâts | ⚡ Électrique | 130% For + 80% Cha · perce 50% · rech. 4 |
| 50 | Vent d'altitude | renfort | — | renfort Agi+Vts+For · rech. 4 |
| 55 | Salve de fer | dégâts | 🌪️ Vent | 120% Agi + 120% Vts · rech. 5 |
| 60 | Flèche d'orage | dégâts | ⚡ Électrique | 160% Cha + 80% For · perce 50% · rech. 5 |
| 65 | Regard des Cimes | renfort | — | renfort Cha+Agi+Vts · rech. 5 |
| 70 | Trait qui ne rate pas | dégâts | ⚡ Électrique | 180% For + 100% Cha · perce 55% · rech. 6 |
| 75 | Ouragan | dégâts | 🌪️ Vent | 200% Vts + 120% Agi · rech. 6 |
| 80 | Pluie d'acier | dégâts | 🌪️ Vent | 180% Agi + 180% Vts + 80% Cha · rech. 6 |
| 85 | Corde d'argent | renfort | — | renfort Cha+Vts+Agi · rech. 5 |
| 90 | Foudre encochée | dégâts | ⚡ Électrique | 240% Cha + 120% For · perce 60% · rech. 7 |
| 95 | Le vent le porte | dégâts | 🌪️ Vent | 260% Vts + 140% Agi · perce 45% · rech. 6 |
| 100 | Un seul trait | dégâts | ⚡ Électrique | 300% For + 160% Cha · perce 70% · rech. 8 |

## Abdi — Mage · 🔥 Feu

*Voix du Vent Noir.* Les dégâts les plus élevés du jeu. Aucune armure ne l'arrête vraiment : il frappe à travers.

| Caractéristique | For | Vit | Déf | Agi | Cha | Vts | Int | Sag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Départ | 16 | 48 | 5 | 6 | 9 | 6 | 16 | 12 |
| Par niveau | 2 | 7 | — | — | 1 | — | 3 | 2 |

| Niv. | Sort | Type | Élément | Effet |
|---:|---|---|---|---|
| 1 | Focus arcanique | renfort | — | renfort For+Cha |
| 1 | Barrière runique | renfort | — | renfort Déf+Vit |
| 1 | Trait du vide | dégâts | 🔥 Feu | 110% For · perce 60% · rech. 2 |
| 1 | Nova | dégâts | 🔥 Feu | 60% For + 40% Cha |
| 5 | Éclat runique | dégâts | 🌿 Herbe | 80% For + 30% Sag · perce 50% · rech. 2 |
| 10 | Transe | renfort | — | renfort For+Cha+Sag · rech. 3 |
| 15 | Faille | dégâts | 🔥 Feu | 110% For + 40% Sag · perce 70% · rech. 3 |
| 20 | Effondrement | dégâts | ⚡ Électrique | 140% For + 50% Cha · perce 60% · rech. 4 |
| 25 | Braise runique | dégâts | 🔥 Feu | 100% For + 60% Int · perce 50% · rech. 3 |
| 30 | Communion du Vent Noir | renfort | — | renfort For+Int+Sag · rech. 4 |
| 35 | Ronce de cendre | dégâts | 🌿 Herbe | 100% Sag + 60% For · perce 50% · rech. 4 |
| 40 | Nova noire | dégâts | ⚡ Électrique | 150% For + 80% Cha · rech. 5 |
| 45 | Sceau brisé | dégâts | 🔥 Feu | 140% Int + 80% For · perce 60% · rech. 4 |
| 50 | Transe profonde | renfort | — | renfort Int+Cha+Sag · rech. 4 |
| 55 | Vigne de suie | dégâts | 🌿 Herbe | 150% Sag + 70% Int · perce 50% · rech. 5 |
| 60 | Orage arcanique | dégâts | ⚡ Électrique | 180% Cha + 90% Int · perce 50% · rech. 5 |
| 65 | Le Vent Noir répond | renfort | — | renfort For+Int+Cha · rech. 5 |
| 70 | Brasier | dégâts | 🔥 Feu | 220% Int + 100% For · perce 65% · rech. 6 |
| 75 | Faille béante | dégâts | 🌿 Herbe | 200% For + 120% Sag · perce 60% · rech. 6 |
| 80 | Effondrement total | dégâts | ⚡ Électrique | 240% For + 140% Cha · perce 60% · rech. 6 |
| 85 | Page interdite | renfort | — | renfort Int+Sag+Cha · rech. 5 |
| 90 | Colonne de feu | dégâts | 🔥 Feu | 280% Int + 120% For · perce 70% · rech. 7 |
| 95 | Ce qui dormait dessous | dégâts | 🌿 Herbe | 240% Sag + 140% Int · perce 60% · rech. 6 |
| 100 | Le dernier mot | dégâts | 🔥 Feu | 340% Int + 180% For · perce 75% · rech. 8 |

## Flask — Assassin · ⚡ Électrique

*Ombre de Tanger.* Insaisissable. Il esquive, riposte, et va assez vite pour jouer deux fois dans le même tour.

| Caractéristique | For | Vit | Déf | Agi | Cha | Vts | Int | Sag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Départ | 13 | 38 | 4 | 12 | 11 | 13 | 8 | 4 |
| Par niveau | 2 | 5 | — | 3 | 2 | 2 | — | — |

| Niv. | Sort | Type | Élément | Effet |
|---:|---|---|---|---|
| 1 | Ruée | renfort | — | renfort Vts+Agi |
| 1 | Invisibilité | renfort | — | renfort For+Cha |
| 1 | Tranchement | dégâts | 🌪️ Vent | 20% For + 40% Agi |
| 1 | Frappe éclair | dégâts | ⚡ Électrique | 80% Agi · perce 45% · rech. 2 |
| 5 | Coup bas | dégâts | 🌪️ Vent | 60% Agi + 40% Vts · perce 30% · rech. 2 |
| 10 | Danse des ombres | renfort | — | renfort Agi+Vts+Cha · rech. 3 |
| 15 | Saignée | dégâts | 🌪️ Vent | 90% Agi + 40% For · perce 50% · rech. 3 |
| 20 | Exécution | dégâts | ⚡ Électrique | 120% Agi + 60% Cha · perce 55% · rech. 4 |
| 25 | Lame courbe | dégâts | 🌪️ Vent | 100% Agi + 50% For · perce 35% · rech. 3 |
| 30 | Pas de l'ombre | renfort | — | renfort Agi+Vts+Cha · rech. 4 |
| 35 | Fil de foudre | dégâts | ⚡ Électrique | 120% Cha + 80% Agi · perce 50% · rech. 4 |
| 40 | Danse blanche | dégâts | 🌪️ Vent | 160% Agi + 90% Vts · perce 45% · rech. 5 |
| 45 | Coup du silence | dégâts | 🌪️ Vent | 140% Agi + 70% For · perce 50% · rech. 4 |
| 50 | Ombre portée | renfort | — | renfort Agi+Cha+Vts · rech. 4 |
| 55 | Décharge | dégâts | ⚡ Électrique | 160% Cha + 90% Vts · perce 50% · rech. 5 |
| 60 | Saignée profonde | dégâts | 🌪️ Vent | 180% Agi + 100% For · perce 55% · rech. 5 |
| 65 | Rien ne le suit | renfort | — | renfort Vts+Agi+For · rech. 5 |
| 70 | Foudre courte | dégâts | ⚡ Électrique | 200% Cha + 120% Agi · perce 60% · rech. 6 |
| 75 | Deux fois | dégâts | 🌪️ Vent | 220% Agi + 120% Vts · perce 55% · rech. 6 |
| 80 | Exécution silencieuse | dégâts | 🌪️ Vent | 240% Agi + 140% Cha · perce 65% · rech. 6 |
| 85 | Dette réglée | renfort | — | renfort Cha+Agi+Vts · rech. 5 |
| 90 | Orage de lames | dégâts | ⚡ Électrique | 260% Cha + 140% Agi · perce 60% · rech. 7 |
| 95 | Il était déjà là | dégâts | 🌪️ Vent | 280% Agi + 160% Vts · perce 60% · rech. 6 |
| 100 | La dernière dette | dégâts | 🌪️ Vent | 320% Agi + 200% Cha · perce 70% · rech. 8 |

## Ce que coûte la montée

| Niveau | XP pour le suivant | XP cumulée |
|---:|---:|---:|
| 1 | 60 | 0 |
| 5 | 486 | 822 |
| 10 | 1 197 | 4 617 |
| 20 | 2 948 | 24 172 |
| 30 | 4 994 | 62 652 |
| 40 | 7 258 | 122 619 |
| 50 | 9 701 | 206 058 |
| 60 | 12 296 | 314 626 |
| 70 | 15 024 | 449 755 |
| 80 | 17 872 | 612 714 |
| 90 | 20 829 | 804 654 |
| 99 | 23 576 | 1 003 046 |
| 100 | — | 1 026 622 |

