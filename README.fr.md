# ayva-stroker-lite

[English](README.md) | **Français**

[![Download Portable .exe](https://img.shields.io/badge/Download-Portable%20.exe-blue?style=plastic)](https://github.com/Verolelb/ayva-stroker-lite/releases/latest/download/AyvaStrokerLite-v1.80.0.exe) [![Soutenir sur Ko-fi](https://img.shields.io/badge/Soutenir%20sur-Ko--fi-72a4f2?style=plastic&logo=kofi&logoColor=white)](https://ko-fi.com/Y1S32DARR7)

💡 **Utilisation facile** : application portable en un seul fichier exe, rien à installer. Au lancement, elle propose d'installer automatiquement ce qui manque (Microsoft Edge, pilote USB-SERIAL CH340).

![Vue manette à l'écran : dessin de la manette avec le stick gauche, LB, A et X en surbrillance, à côté du modèle 3D](docs/fr/gamepad-view.png)

Une petite application de stroker web propulsée par [Ayva.js](https://github.com/ayvasoftware/ayvajs) et Vue 3.

## Quoi de neuf

- 🌀 **La torsion tient sa position pendant une pause** : pendant une pause aléatoire du jeu libre, la torsion reste figée à la position qu'elle avait au début de la pause, puis repart de cette même position à la reprise. Elle n'est plus ramenée à la position du mouvement.
- ⏸️ **Les pauses gèlent aussi les blocs auto** : pendant une pause aléatoire du jeu libre, la fenêtre des blocs course auto, avance auto et latéral auto s'arrête aussi et reprend au même point quand le mouvement repart. L'appareil reste immobile pendant toute la pause.
- ↔️ **Avance auto et latéral auto : même système que la course auto** : le BPM auto ne règle plus que la vitesse de la fenêtre qui glisse entre les barrières. L'axe continue de suivre le mouvement joué au BPM principal, à l'intérieur de la fenêtre, comme pour la course auto.
- ☕ **Bouton de soutien Ko-fi** : le bouton de soutien en bas à droite ouvre maintenant Ko-fi (« Soutenez-moi sur Ko-fi », bleu Ko-fi) à la place de PayPal. Le message de démarrage pointe aussi vers Ko-fi.
- 🕹️ **Manette toujours entièrement visible** : le dessin de la manette se place sous le panneau Sortie et passe à côté quand la fenêtre est trop courte ; le mode avancé et les blocs auto dépliés ne peuvent plus le cacher.
- 🖱️ **Panneau Mouvements entièrement visible** : le panneau Mouvements affiche toute sa liste au lieu d'être coupé par son propre ascenseur ; la colonne de droite défile quand la fenêtre est courte.
- 🎚️ **Plage BPM depuis 0** : le slider de plage BPM de la zone de droite peut maintenant descendre jusqu'à 0 (sa valeur basse s'arrêtait à 10).
- 🧩 **Pas de mouvement brusque en activant le mode avancé** : afficher les blocs auto ne réinitialise plus la fenêtre de course, d'avance ou de latéral.
- 🌀 **Choix de torsion aussi en mode manuel** : « Torsion toujours active / inactive / aléatoire » s'applique maintenant aussi à un mouvement lancé directement dans la liste, pas seulement en Jeu libre.
- 🛡️ **Jeu libre ne reste plus bloqué** : le démarrage est refusé tant qu'aucun mouvement n'est chargé, et des réglages enregistrés illisibles n'empêchent plus la liste des mouvements de se charger.
- 🎯 **Plus de sauts de position au changement de mouvement** : la torsion ne repart plus d'un autre point quand un mouvement change (ses réglages glissent pendant la transition) ; l'avance auto et le latéral auto restent pilotés par leur vague pendant les transitions et le démarrage, sans changements de position hyper rapides.
- 🎤 **« torsion plus vite » / « torsion moins vite »** : ces commandes vocales (option Étendues) déplacent les deux poignées du slider BPM torsion vers la droite ou la gauche, sans toucher au BPM principal.
- 🧩 **Bouton « Mode avancé »** : en haut à droite de la zone Sortie. Désactivé par défaut, il masque les trois blocs auto (course, avance, latéral), les désactive complètement et ignore leurs commandes vocales. Activé, il affiche les trois blocs repliés ; on peut ensuite les déplier, les régler et les piloter à la voix. Le choix est mémorisé.
- 🎚️ **Vitesses auto et torsion plus régulières** : quand « Changement de BPM plus doux » est coché, un nouveau BPM tiré pendant une transition (avance auto, latéral auto, course auto ou torsion) repart maintenant de la vitesse en cours au lieu de sauter d'un coup. Fini les à-coups de vitesse dans l'avance auto et la torsion.
- 🌀 **Filtre de torsion dans Mouvements** : trois cases exclusives en tête de la zone Mouvements (en bas à droite). « Torsion toujours active » ne tire au sort que les mouvements avec torsion, « Torsion toujours inactive » que les mouvements sans torsion (torsion forcée au repos, même si « Torsion par défaut » est cochée), « Torsion aléatoire » tire parmi tous les mouvements. Le choix est mémorisé. Si aucun mouvement du type demandé n'est activé, l'app reprend les mouvements actifs (torsion ajoutée en mode actif, retirée en mode inactif).
- 🛡️ **Connexion SR6 plus sûre** : à la connexion, l'appareil ne saute plus d'un coup vers la position initiale. Une commande TCode de vitesse lente (0,12 axe/s) le fait glisser doucement vers la position initiale (environ 4 s pour la moitié de course), en partant de sa position actuelle ; les sorties de lecture ne sont activées qu'à la fin du trajet et Lecture / Position initiale sont bloquées pendant ce temps.
- 🎚️ **Changement de BPM plus doux** : nouvelle case sous « Plage BPM » dans la zone de droite. Cochée, chaque changement de BPM passe par une courbe en S (durée proportionnelle à l'écart, 0,7 à 2,5 s) : BPM principal entre deux mouvements, BPM des trois blocs auto et BPM torsion. Décochée, les changements restent immédiats.
- 🎤 **Commandes vocales des blocs auto sans option Étendues** : « course auto active » / « course auto désactive », « avance auto active » / « avance auto désactive » et « latéral auto active » / « latéral auto désactive » fonctionnent directement, avec ou sans l'option Étendues.
- 🌀 **BPM torsion vraiment indépendant** : la torsion est pilotée à son propre rythme pendant toute la lecture, transitions et démarrages compris, sans suivre le BPM du mouvement ni les à-coups de transition. Les bornes enregistrées sont reprises dès le lancement.
- ↔️ **Avance auto et latéral auto agissent maintenant sur leurs axes** : l'avance et le latéral sont pilotés directement par leur bloc auto. L'axe parcourt la fenêtre qui glisse entre les barrières, au rythme du BPM auto, au lieu de seulement déplacer les limites.
- 🌀 **BPM torsion indépendant** : juste sous la ligne `torsion`, un slider **BPM torsion** règle la vitesse de la torsion indépendamment du BPM principal. Deux poignées, borne basse et borne haute (1 à 120 BPM, écart minimum 0,1) : à chaque aller-retour de torsion, la vitesse est tirée entre les deux bornes ; la barre du milieu déplace les deux poignées ensemble. La torsion garde sa plage, sa phase et son excentricité (torsion par défaut ou mouvement).
- 🎢 **Avance auto et latéral auto** : les axes avance et latéral ont maintenant le même bloc automatique que la course auto (barrières, BPM auto à deux bornes, forme), avec les commandes vocales « avance auto… » et « latéral auto… ». Les blocs course auto, avance auto et latéral auto sont repliables : repliés, ils tiennent sur une seule ligne avec leur case à cocher ; dépliés, ils montrent toutes les options. L'état replié/déplié est mémorisé.
- 🎚️ Le **BPM de la course auto** a maintenant deux poignées, une borne basse et une borne haute, que l'on peut rapprocher jusqu'à 0,1 BPM : à chaque aller-retour, la vitesse est tirée entre les deux bornes. On peut aussi saisir la barre du milieu pour déplacer les deux poignées ensemble, comme sur les autres sliders. « course auto plus vite / moins vite » décale les deux bornes.
- ⚡ **Connexion SR6 plus rapide dans l'exe** : l'exe trouve et ouvre lui-même le port USB-SERIAL CH340. La fenêtre Edge « Recherche en cours d'appareils… » n'apparaît plus pour la SR6 ou l'OSR2 : un clic suffit pour se connecter. Les autres ports série (ou le site en ligne) utilisent toujours la fenêtre Edge habituelle.
- ↔️ « plus à droite » / « plus à gauche » fonctionnent maintenant aussi en mode normal, comme « plus haut » / « plus bas ». En mode étendu, ils déplacent toujours l’axe latéral quand il est sélectionné.
- ♻️ **Réinitialiser les réglages** dans le menu des réglages (icône engrenage) : après confirmation, efface toutes les préférences, les réglages vocaux et les données personnalisées, puis recharge l’application comme à la première utilisation.
- 📂 **Ouvrir le dossier des réglages** dans le menu des réglages (icône engrenage) : ouvre le dossier où l’application garde ses préférences (le profil Edge utilisé par l’exe).
- 🕹️ Le dessin de la manette à l'écran se place maintenant sous le panneau Sortie : le bloc course auto ne le cache plus.
- 💬 Le pop-up « ? », l’encart Commandes étendues et ce README précisent les deux façons de faire : l’axe et le mouvement dans la même phrase (« roulis plus haut »), ou l’axe seul puis seulement le mouvement (« roulis », puis « plus serré »). L’axe reste sélectionné 8 secondes après chaque mouvement : les mouvements peuvent s’enchaîner sans redire l’axe.
- 📏 Nouveaux mots pour la course : « plus long / plus longue / plus longues » et « plus court / plus courte / plus courtes » comme « plus large / plus serré ».
- ↔️ « plus à droite » et « plus à gauche » comme « plus haut / plus bas » : avec « latéral » sélectionné, la barre affiche « Plus à droite (latéral) » ou « Plus à gauche (latéral) ». Ces mots marchent dans les cinq langues.
- 🔔 Bips de confirmation plus forts et plus longs, joués comme un son normal (petit fichier audio intégré, avec secours Web Audio). Le bip répond aussi aux commandes habituelles quand l’option est cochée, et le son se débloque au premier clic ou touche dans la fenêtre.
- 💬 Le pop-up « ? » et l’encart Commandes étendues disent maintenant : dites l’axe, attendez qu’il soit sélectionné, puis dites le mouvement.
- 🎯 En mode Commandes étendues, un mouvement ne s’applique que si l’axe a été entendu avant : « roulis » puis « plus serré » sélectionne le roulis (bandeau « Axe sélectionné : roulis » et ligne surlignée), et « plus serré » dit seul ne bouge plus la course. La sélection reste active quelques secondes après chaque mouvement.
- 🔔 Option « Bips » dans la barre vocale : un bip grave quand l’axe (ou la course auto) est sélectionné, un bip plus aigu quand le mouvement est appliqué.
- 🗣️ « courses plus serrées » et « course plus serrée » sont reconnus (pluriels et féminins de « serré »).
- 🌐 Toute l'interface est traduite en anglais, français, espagnol et chinois.
- 🎚️ Deux nouveaux sliders Master (Master et max master) pilotent les six axes d'un coup.
- ↔️ On peut saisir la barre colorée d'un slider pour déplacer les deux points ensemble, sans les bouger un par un.
- 🎮 Toute manette fonctionne : le stick gauche pilote la course, le stick droit la plage de BPM, A/Croix lance ou arrête, X/Carré revient à la position initiale.
- 🕹️ Un dessin animé de la manette à l'écran montre les sticks et les boutons en temps réel.
- 🎤 Les commandes vocales déplacent les sliders et contrôlent la lecture en cinq langues.
- 🎚️ Les commandes vocales `master` (`master plus large`, `master plus bas`, `tous plus serré`) déplacent le slider Master lui-même : seuls les axes dont la case de gauche est cochée le suivent (la course reste à l'écart quand la course auto est activée), exactement comme un glissement.
- 🎛️ Les commandes de course auto pilotent ses sliders barrières et forme (`course auto plus large`, `course auto plus haut`, `course auto plus arrondie`), et `plus large` / `moins large` changent la longueur de la course auto dans la limite des barrières.
- 🎤 Écoute plus fiable : les mots entendus pendant la phrase sont gardés même si la session se ferme avant la fin (ils sont utilisés au lieu d'être perdus), le micro redémarre plus vite après un silence, et une session bloquée (qui ne démarre pas ou qui ne se termine pas) est relancée seule. Une erreur de micro passagère est réessayée avant d'abandonner. L'écoute reste allumée d'un lancement à l'autre.
- 🗣️ « Tangage » entendu comme « t'engages » ne bouge plus la course : il est reconnu comme le tangage. Ajout de plusieurs variantes proches dans les cinq langues.
- 🎤 Reconnaissance : plus de mots et de phrases proches dans les cinq langues (chinois traditionnel compris), les commandes étendues comptent les répétitions (`course plus large plus large` bouge deux fois), et le journal vocal note la confiance du moteur.
- 🎤 Moins de coupures de micro : un redémarrage après un silence ne montre plus « Reconnexion… », les erreurs réseau ou micro occupé réessaient seules, et le journal vocal note le nombre de redémarrages de session.
- 🪟 La fenêtre Commandes vocales est maintenant flottante et déplaçable pendant que le logiciel tourne ; la case **Étendues** est dans la barre vocale avec une bulle d'aide, un nom d'axe dit seul attend le mouvement suivant (« avance » … « plus serré »), et les petites erreurs de reconnaissance sont mieux acceptées.
- 🗣️ Une option « Commandes étendues » dans la fenêtre Commandes vocales : dites d'abord le nom de l'axe, puis le mouvement (`course plus large`, `avance plus serré`, `roulis plus haut`…), plus `course auto active / désactive`, `plus vite / moins vite`, `plus large / plus serré`.
- 🌀 Les mouvements sont groupés par catégorie avec une case par famille, plus une section « Mouvements extra » avec sept thèmes de mouvements.
- ⏱️ Les pauses peuvent durer jusqu'à 160 s et le motif le plus court est maintenant de 0,5 s.
- 🪟 `launcher.bat` installe les dépendances, démarre le serveur et ouvre l'app dans Edge sous Windows.
- ⬆️ L'application vérifie les mises à jour au démarrage. Un bouton **Mettre à jour** en bas à droite, à côté du numéro de version, permet de revérifier, et l'exe télécharge et redémarre tout seul sur la nouvelle version.
- 🛠️ Au démarrage, l'exe vérifie qu'il ne manque rien (Microsoft Edge, pilote USB-SERIAL CH340) et propose de télécharger et d'installer automatiquement ce qui manque.
- 🎢 Une option « course auto » sous « course » : la fenêtre de course sélectionnée glisse d'elle-même entre un point bas et un point haut, en sinusoïde à son propre BPM, avec une forme réglable (pointue à arrondie).

🐛 Un bug ? Ouvre une issue sur GitHub.

Ce dépôt est un fork personnel de
[Ayva Stroker Lite](https://github.com/ayvasoftware/ayva-stroker-lite). Le guide pas à pas
d'origine se trouve
[ici](https://ayvajs.github.io/ayvajs-docs/tutorial-ayva-stroker-lite.html).

## Fonctionnalités

### Interface et langues

![Interface française avec le menu de langue ouvert : sliders Master, panneaux traduits et bouton Manette](docs/fr/language.png)

Toute l'interface est traduite en anglais, français, espagnol et chinois, avec le bouton de
langue 🌐 en bas à gauche. Les deux sliders principaux s'appellent **Master** et
**max master** (主控 en chinois). On peut aussi faire glisser ces sliders par leur barre
colorée entre les deux poignées pour déplacer les deux points à la fois.

### Panneau Sortie

![Panneau Sortie : un slider de limite et un slider max par axe, plus les sliders Master et max master](docs/fr/output-panel.png)

Chaque axe (course, avance, latéral, torsion, roulis, tangage) est contrôlé par deux sliders :

- un slider de **limite d'axe** (deux poignées) qui borne la plage de l'axe. Les limites
  sont envoyées directement à l'appareil via `ayva.updateLimits()`.
- un slider **max `<axe>`** (0-100 %) qui plafonne la part de sa plage totale que cet axe
  peut utiliser en jeu libre. Exactement comme l'amplitude max d'origine, le centre du
  mouvement dérive aussi aléatoirement d'un mouvement à l'autre, pour que le jeu libre
  continue de bouger autour au lieu de répéter la même fenêtre sans fin.

Chaque axe porte aussi deux cases à cocher, une devant chacun de ses sliders :

- celle de gauche décide si le slider **Master** pilote cet axe ;
- celle de droite décide si **max master** le pilote.

Un axe décoché garde ses propres valeurs quand un slider master bouge. Les deux cases de
la ligne `Master` cochent ou décochent toute leur colonne d'un coup. Tout est coché au
départ et mémorisé entre les sessions.

Deux sliders master envoient une même valeur à tous les axes à la fois :

- **Master** applique le même min/max aux six sliders de limite d'axe.
- **max master** applique la même valeur aux six sliders max.

L'axe course garde le nom historique `max-amplitude`, pour que les valeurs enregistrées et
les scripts lisant `parameters.maxAmplitude` continuent de marcher.

#### Course auto, avance auto, latéral auto

Sous les lignes `course`, `avance` et `latéral`, un bloc automatique fait glisser la
fenêtre de l'axe sélectionné, sans changer sa longueur. Les trois blocs marchent pareil
et sont repliables : replié, un bloc tient sur une seule ligne avec son nom, la case à
cocher et un résumé (longueur, barrières, BPM) ; déplié, il montre toutes les options
(barrières, BPM auto, forme, aide). L'état replié/déplié est mémorisé.
Le mouvement est une sinusoïde simple dont le **BPM auto** est indépendant de la plage
BPM des Paramètres. Comme pour la course auto, le bloc ne déplace que la fenêtre de
l'axe : l'axe continue de suivre le mouvement joué au BPM principal, à l'intérieur de la
fenêtre (longueur = amplitude), pendant que la fenêtre glisse entre les barrières.
Le **BPM auto** a deux poignées, **borne basse** et **borne haute** (de 1 à 120 BPM,
écart minimum 0,1 BPM) : à chaque aller-retour, la vitesse est tirée entre les deux
bornes (égales ou presque, la vitesse reste fixe). La barre entre les poignées déplace
les deux bornes ensemble, comme sur les autres sliders.
Deux barrières, **point bas** et **point haut** (à la place de « course max » sur cette
ligne), limitent la course de la fenêtre : elle ralentit au contact puis repart.

Le curseur **forme** règle la sinusoïde : à gauche plus **pointue** (vitesse plus
constante, demi-tour plus net), au centre la sinusoïde simple, à droite plus **arrondie**
(la fenêtre ralentit plus longtemps au contact des barrières). Tout est mémorisé. Quand
« course auto » est cochée, les poignées de `course` sont pilotées automatiquement (le
slider est verrouillé, le slider Master laisse la course tranquille). Les commandes
vocales de course agissent encore sur sa longueur : `plus large` / `moins large`
(`course plus large` / `course plus étroite`) la changent dans la limite des barrières,
tandis que `plus haut` / `plus bas` ne s'appliquent pas et répondent par un court rappel.
Avec les commandes étendues, « course auto… » pilote le bloc lui-même : `active` /
`désactive`, `plus vite` / `moins vite` (décale les deux bornes du BPM auto), `plus large` / `moins large` et `plus haut` /
`plus bas` (slider barrières), `plus arrondie` / `plus pointue` (slider forme) ; décochée,
la course manuelle fonctionne comme avant. Les mêmes commandes existent pour l'avance et
le latéral : « avance auto active », « latéral auto plus vite », « avance auto plus
arrondie »…
Le bouton **Stop** met la sinusoïde en pause à sa position ; **Play** reprend exactement
au même point.

#### BPM torsion

Sous la ligne `torsion` du panneau Sortie, le slider **BPM torsion** règle la vitesse de la
torsion de manière indépendante du BPM principal. Il a deux poignées, **borne basse** et
**borne haute** (de 1 à 120 BPM, écart minimum 0,1 BPM) : à chaque aller-retour, la vitesse
est tirée entre les deux bornes (égales ou presque, la vitesse reste fixe), et la barre
entre les poignées déplace les deux bornes ensemble. La torsion garde sa plage, sa phase
et son excentricité (torsion par défaut ou mouvement qui tourne) ; un mouvement sans
torsion reste sans torsion. Elle garde son propre rythme pendant les transitions et les
changements de mouvement, sans jamais suivre le BPM principal. Le réglage est mémorisé.

### Jeu libre

- Plage de BPM aléatoire, avec changement instantané ou accélération continue.
- Intervalles de pause (jusqu'à 160 s) et durées aléatoires, avec une rampe de
  décélération/accélération fluide de chaque côté de chaque pause. Pendant chaque pause,
  la fenêtre des blocs auto (course, avance, latéral) se gèle aussi et reprend au même point.
- Durées de motif (minimum 0,5 s) et de transition aléatoires.
- Torsion par défaut optionnelle, avec sa plage, sa phase et son excentricité.
- La bibliothèque TempestStroke intégrée, plus les mouvements personnalisés et les
  comportements AyvaScript.
- Catégories de mouvements (mouvements complets, taquineries, frottements, mouvements
  courts, mouvements mi-longs) : une case à cocher par famille active ou désactive tous ses
  mouvements d'un coup.
- Une section **Mouvements extra** dépliable dans le panneau Mouvements, avec des
  mouvements regroupés par thème : vrilles, vagues, flottements, pendules, courbes,
  aléatoires et rebonds.
- Mode manuel : lancer n'importe quel mouvement directement depuis le panneau Mouvements.

![Panneau Mouvements : une case par famille (Mouvements complets, Taquineries, Frottements, Mouvements courts, Mouvements mi-longs) et la section Mouvements extra dépliée](docs/fr/strokes.png)

### Commandes vocales

Le panneau Sortie a un bouton **Voix** qui écoute via l'API Web Speech du navigateur (Chrome
et Edge), un choix de langue (Français, English, Español, 日本語, 中文) et un lien
**Commandes vocales** qui ouvre la liste complète des phrases dans une fenêtre flottante :
tirez sa barre de titre pour la déplacer et laissez-la ouverte pendant que le logiciel
tourne derrière. Dire une phrase déplace les deux poignées du slider de limite de course ou
de torsion, à l'arrêt comme pendant la lecture.

![Barre vocale (micro, choix de langue, état) et liste des commandes en cinq langues](docs/fr/voice-commands.png)

| But | Français | English | Español | 日本語 | 中文 |
| --- | --- | --- | --- | --- | --- |
| Course plus haute | plus haut | higher | más alto | もっと上 | 高一点 |
| Course plus basse | plus bas / moins haut | lower | más bajo | もっと下 | 低一点 |
| Plage de course plus large | plus large | wider | más ancho | もっと広く | 宽一点 |
| Plage de course plus serrée | plus serré | narrower | más estrecho | もっと狭く | 窄一点 |
| Plus de torsion | tourne plus | twist more | gira más | もっとひねって | 转多一点 |
| Moins de torsion | tourne moins | twist less | gira menos | ひねりを弱く | 转少一点 |
| BPM plus rapide | plus vite / accélère | faster / speed up | más rápido / acelera | もっと速く / 加速 | 快一点 / 加速 |
| BPM plus lent | moins vite / ralentis | slower / slow down | más lento / desacelera | もっと遅く / 減速 | 慢一点 / 减速 |
| Jeu libre | lance / démarre | start / play | empieza / inicia | スタート | 开始 |
| Arrêter | arrête / stop | stop / pause | detente / alto | ストップ | 停止 |
| Position initiale | home / position initiale | home / go home | home / posición inicial | ホーム | 回家 |

`faster` et `slower` décalent toute la plage de BPM (les deux poignées), comme quand on tire
la plage dans le panneau Paramètres. `start`, `stop` et `home` sont les trois boutons de
lecture : ils lancent le jeu libre, arrêtent le mouvement et renvoient l'appareil à sa
position initiale.

L'ampleur d'une commande se règle en bas de la fenêtre Commandes vocales : hauteur de
course (0,05 de la plage 0–1 par défaut), largeur de course et de torsion (0,10 de largeur
chacune) et BPM (5). La nouvelle valeur s'applique à la commande suivante, est bornée à des
limites raisonnables et est mémorisée dans le navigateur ; **Réinitialiser** remet les
valeurs d'origine.

**Commandes étendues (option).** Dans la fenêtre Commandes vocales, cochez *Commandes
étendues* pour piloter les six axes de sortie et la course auto par leur nom. Dites
d'abord l'axe, puis le mouvement : `course plus large`, `avance plus serré`, `roulis plus
haut`, `tangage plus bas`, `torsion plus vite` (BPM)… Cela marche dans chaque langue avec
les noms d'axes traduits (`stroke wider`, `surge tighter`, `roll higher`…). Course auto :
`course auto active`, `course auto désactive`, `course auto plus vite`, `course auto plus
lent`, `course auto plus large`, `course auto plus serré`. Avance auto et latéral auto :
`avance auto active`, `avance auto plus vite`, `latéral auto active`, `latéral auto plus
vite`… L'option est désactivée par
défaut et mémorisée dans le navigateur ; désactivée, les commandes habituelles marchent
exactement comme avant. La case **Étendues** est aussi dans la barre vocale, avec une bulle
« ? » qui l'explique. Deux façons de commander un axe : dites l'axe et le mouvement dans
la même phrase (« roulis plus haut »), ou dites l'axe seul (« avance ») et attendez qu'il
soit sélectionné, puis dites seulement le mouvement (« plus serré »). L'axe sélectionné
reste actif 8 secondes après chaque mouvement : on peut enchaîner « plus serré », « plus
haut » sans redire l'axe. Pendant l’attente, un bandeau affiche « Axe sélectionné : … —
dites le mouvement » et la ligne de l’axe est surlignée. Un mouvement dit sans axe
sélectionné ne fait rien (la barre indique qu’il faut d’abord dire l’axe). L’option **Bips** de la barre vocale
ajoute deux bips différents : un pour l’axe sélectionné, un plus aigu pour le mouvement
appliqué. « plus long » / « plus court » remplacent « plus large » / « plus serré », et « plus à droite » / « plus à gauche » remplacent « plus haut » / « plus bas » sur l’axe latéral. Le préfixe `master` (`tous`, `global`) déplace le slider Master lui-même, dans toutes
les langues prises en charge : les axes cochés devant le slider le suivent et les autres
gardent leurs valeurs ; quand un mode auto (course, avance ou latéral) est activé, son axe
reste à l'écart, comme lors d'un glissement.

La reconnaissance est volontairement tolérante pour improviser : accents, majuscules et
ponctuation sont ignorés, chaque langue comprend de nombreuses variantes de la même
commande, et les mots de remplissage sont acceptés. Une phrase correspond aussi quand elle
contient tous les mots clés d'une expression, dans n'importe quel ordre. Les commandes
courtes peuvent se dire en un seul mot (`maison`, `haut`, `large`, `stop`, `para`…), les
quasi-erreurs du recognizer sont acceptées (`moins larq` → *moins large*, `tourne-moi` →
*tourne moins*, `mason` → *maison*), et les deux orthographes japonaises en kana sont
traitées pareil. Une transcription inconnue de la langue choisie est essayée contre les
quatre autres vocabulaires, donc un mot anglais (`play`, `start`, `home`) marche quelle que
soit la langue choisie, tant qu'une seule commande correspond. `npm run test:voice` rejoue
une liste de transcriptions réelles dans les cinq langues contre le matcher.

Chaque phrase reconnue est gardée dans un journal vocal local (les 500 dernières,
enregistrées dans le navigateur) avec la phrase, les variantes entendues, la commande
trouvée, la langue d'écoute, la langue de l'interface et l'option Commandes étendues. La
section **Journal vocal** de la fenêtre Commandes vocales les compte et propose **Copier le
rapport**, **Télécharger** et **Effacer**. Rien n'est envoyé.

### Manette

![Fenêtre Manette : manette connectée, menus d'assignation des sticks et aides sur les boutons](docs/fr/gamepad.png)

Toute manette exposée par le navigateur fonctionne (Xbox, PlayStation, Switch, manettes USB
ou Bluetooth génériques). Le stick gauche pilote le slider de course et le stick droit la
plage de BPM par défaut ; chaque stick peut être assigné à un autre slider dans la fenêtre
Manette, ouverte avec le bouton 🎮.

- Haut/bas : élargir ou rétrécir la plage.
- Gauche/droite : déplacer les deux points du slider ensemble.
- Bouton du bas (A / Croix / B) : lecture / arrêt.
- Bouton de gauche (X / Carré / Y) : position initiale.

Le mouvement est lissé et reste régulier quand le stick est maintenu à fond.

Quand une manette est connectée, un dessin animé de la manette apparaît à gauche de
l'écran, à côté du modèle 3D. Les sticks et les boutons s'allument quand vous les bougez.

### Navigateurs

Testé et fonctionne bien avec **Microsoft Edge**. Les commandes vocales ont besoin de
l'API Web Speech, fournie par Chrome et Edge.

## Installation du projet

```sh
npm install
```

### Compilation et rechargement à chaud pour le développement

```sh
npm run dev
```

Le serveur de développement écoute sur <http://localhost:8081>. Sous Windows, `launcher.bat`
installe les dépendances au premier lancement, démarre ce serveur et ouvre directement
Microsoft Edge.

### Compilation et minification pour la production

```sh
npm run build
```

### Lint avec [ESLint](https://eslint.org/)

```sh
npm run lint
```

### Application Windows (exe)

`release/AyvaStrokerLite-v1.80.0.exe` est un lanceur Windows en un seul fichier. Il sert l'application
intégrée sur `127.0.0.1` et l'ouvre dans une fenêtre d'application Microsoft Edge.
Double-clique dessus : pas de terminal ni de Node.js. Il faut Microsoft Edge, le pilote
USB-SERIAL CH340 (pour brancher la SR6 ou l'OSR2 en USB) et .NET Framework 4.x.
Au démarrage, si Microsoft Edge ou le pilote CH340 manque, une fenêtre propose de les
télécharger et de les installer automatiquement (Windows demande l'autorisation
administrateur). Si tout est déjà installé, rien ne s'affiche. La case « Ne plus me
proposer au démarrage » masque la fenêtre. Comme il tourne dans Edge, la
connexion à l'appareil, la manette et les commandes vocales marchent comme dans le
navigateur.

Le fichier n'est pas signé, donc Windows SmartScreen peut afficher un avertissement au
premier lancement : clique sur **Informations complémentaires**, puis sur **Exécuter quand
même**. Pour le reconstruire, lance `npm run build`, puis
`powershell -ExecutionPolicy Bypass -File launcher/build.ps1` (source :
`launcher/AyvaLauncher.cs`).

## Crédits

Ayva Stroker Lite est créé et maintenu par
[ayvasoftware](https://github.com/ayvasoftware). Tout le crédit pour l'application d'origine,
la bibliothèque Ayva.js et les motifs TempestStroke revient à ses auteurs.
