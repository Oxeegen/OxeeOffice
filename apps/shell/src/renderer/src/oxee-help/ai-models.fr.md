# Modèles IA et paramètres

## Fournisseurs et modèles

Les modèles et les clés se configurent dans les Paramètres (le bouton **Paramètres** en bas à gauche de l’accueil) :

![La fenêtre des paramètres](img/settings-general.png)

- **Oxeegen** est le fournisseur par défaut. Dans **Paramètres ▸ Modèle IA**, choisissez votre région avec **US** ou **EU** (chaque région a ses propres clés), collez votre clé API Oxeegen, et le point de terminaison se remplit tout seul. Les modèles sont **Oxee Max** (par défaut), **Pro**, **Flash** et **Instant**.
- **Changez de modèle à tout moment** avec la pastille de modèle en bas de chaque panneau IA ; le choix s’applique dans tous les éditeurs ouverts. **Gérer les modèles…**, en fin de liste, ouvre cette page des Paramètres.
- Les modèles Oxee utilisent leurs propres réglages serveur : OxeeOffice n’envoie ni température ni limite de sortie. Les étapes qui exécutent un plan — rédiger les diapositives, vérifier leur mise en page, écrire de longs documents — demandent au modèle de répondre sans sa phase de raisonnement, et prennent quelques secondes.
- **Niveau de raisonnement** : Oxee Max, Pro et Flash proposent **No reasoning** (sans raisonnement), **Low** (faible), **Extra High** (très élevé) et **Max**. Oxee Max démarre sans raisonnement (rapide, et suffisant pour la plupart des tâches), Pro et Flash à **Max**. Choisissez-le avec la pastille à côté du modèle dans la zone de saisie de n’importe quel panneau IA, ou dans Paramètres ▸ Modèle IA ; le choix est enregistré pour chaque modèle. Les niveaux bas répondent plus vite ; Max soigne le plus les demandes difficiles. Les étapes qui exécutent un plan gardent le raisonnement désactivé quel que soit le niveau, et Oxee Instant n’a pas de niveau car il ne raisonne jamais.
- **Points de terminaison personnalisés (BYOK)** : Paramètres ▸ IA prend une URL de base et une clé API par protocole — compatible OpenAI, Anthropic, Gemini, DeepSeek, DashScope (qwen) et plus. Les clés sont stockées dans le fichier de paramètres de l'application sur cet ordinateur et envoyées uniquement dans les en-têtes de requête. Atlas Cloud fait partie des protocoles intégrés. Un point de terminaison personnalisé peut aussi fixer son protocole, des options de compatibilité (sans température, renvoi du raisonnement, `max_completion_tokens`, vision), des en-têtes supplémentaires, un délai d’inactivité, une clé lue dans une variable d’environnement et une liste de modèles déclarés.
- Un fournisseur différent peut être choisi par capacité dans **Paramètres ▸ Médias IA et recherche** : la recherche web et d’images passe par **Brave** (collez une clé API Brave dans l’entrée de recherche Oxeegen), la création et la modification d’images par **Oxee-image**, et l’analyse d’images et de vidéos par les modèles Oxee. Laissez-y la clé Oxeegen vide pour utiliser celle de **Modèle IA**. Oxee-image ne fait pas de fond transparent ; pour un logo ou une icône détourés, choisissez un modèle d’images OpenAI. **Gen Search (local)** dirige la recherche web vers un index Gen Search que vous hébergez ; tant qu’il est choisi, aucune requête ne part vers un service de recherche sur Internet.
- Le bouton en forme d’œil à côté d’une clé API affiche la clé enregistrée.
- **Tester la connexion** : vérifie que le point de terminaison est joignable et que le modèle est visible avant d’enregistrer.
- Les URL de base peuvent porter un chemin et une chaîne de requête (style passerelle) ; les chemins de point de terminaison sont concaténés correctement.

## Intégration CLI (classe Codex)

- Les paramètres acceptent le chemin d’un programme CLI local (les répertoires personnel non ASCII et un préfixe ~ fonctionnent ; ~ est développé automatiquement) ; Détecter les modèles sonde les modèles disponibles du CLI.
- La validation vérifie uniquement l’existence — aucune restriction de jeu de caractères.

## Commande vocale

- Désactivée par défaut. Activez-la dans **Paramètres ▸ Voix**. Un bouton de microphone apparaît dans la barre d’onglets, et **Ctrl+Maj+Espace** (⌘+Maj+Espace sur Mac) fait venir la fenêtre vocale depuis n’importe quelle application ; le raccourci est modifiable.
- Dites ou tapez une commande : « mets le titre en gras », « page suivante », « fais une présentation de trois diapositives à partir de ce fichier », « annule ». Les plus simples, comme « page suivante », « aller à la page 5 », « défaire » ou « retour à l’accueil », s’exécutent aussitôt, sans le modèle, quand OxeeOffice est la fenêtre au premier plan. Déposez des fichiers sur la fenêtre pour les joindre à la prochaine commande.
- La **reconnaissance vocale** et les **réponses vocales** passent par Oxeegen (`voxee-stt` et `voxee-tts-mini`) avec la clé de Modèle IA. Les commandes passent par le **modèle principal**, celui choisi dans Modèle IA, à son niveau de raisonnement. Dans **Modèles de commande vocale**, chacun peut utiliser un autre point de terminaison compatible OpenAI, et **Tester** vérifie les trois.
- Les réponses sont lues en anglais, français, espagnol, italien, portugais et hindi. La voix de l’ordinateur lit les autres langues. Une commande tapée reçoit une réponse écrite.
- Sous Windows et macOS, elle peut aussi ouvrir, lire et utiliser d’autres applications ; macOS demande d’abord les autorisations Accessibilité et Enregistrement de l’écran. Tout ce qui envoie, supprime, paie ou écrase un fichier attend votre « oui », à voix haute ou d’un clic sur la carte qui pose la question ; sans réponse au bout d’une minute, rien n’est fait. **Échap**, le bouton d’arrêt ou « stop » arrête une commande.
- **À garder en tête** contient des consignes suivies à chaque commande : comment vous appeler, la langue des réponses, vos applications préférées.

## Vidéo commentée et court-métrage (Slides)

- Dans l’onglet **Vidéo** de Slides, **Créer une vidéo commentée** pose quelques questions, écrit un script pour chaque diapositive à partir de son texte et de ses commentaires, et le fait lire phrase par phrase. Le **Volet Script** montre chaque phrase : modifiez-en une, liez-la à un objet de la diapositive ou laissez l’IA réécrire la diapositive, et seules les phrases modifiées sont lues à nouveau. **Exporter la vidéo** produit la vidéo, avec des sous-titres et un pointeur si vous le souhaitez.
- **Générer un court-métrage** recompose toute la présentation en 20 à 40 secondes d’animation, avec une voix et une bande-son. Le texte reste modifiable ensuite.
- Le script est écrit par le modèle choisi, à son niveau de raisonnement. Les voix sont celles d’Oxeegen (`voxee-tts-mini`), avec la clé de Modèle IA : anglais, français, espagnol, italien, portugais et hindi. Un script dans une autre langue peut être écrit, mais pas lu. Les phrases sont lues l’une après l’autre : une longue présentation prend quelques minutes.
- Un court-métrage crée aussi des images, avec le fournisseur choisi pour la génération d’images.

## Quand les changements s’appliquent

- Les changements de modèle et de point de terminaison s’appliquent immédiatement ; une conversation en cours conserve l’ancienne configuration jusqu’à son tour suivant.
