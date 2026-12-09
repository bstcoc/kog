import type { DocsMessages } from "./docs-types";

export const docsFr: DocsMessages = {
  navLabel: "Documentation",
  onThisPage: "Sur cette page",
  previous: "Précédent",
  next: "Suivant",
  copySnippet: "Copier l’extrait",
  groups: {
    start: "Démarrer",
    learn: "Comprendre",
    reference: "Référence",
  },
  titles: {
    "quick-start": "Démarrage rapide",
    "review-radar": "Review Radar",
    "codebase-xray": "Codebase X-Ray",
    "risk-signals": "Risk Signals",
    "mcp-server": "Serveur MCP",
    configuration: "Configuration",
  },
  leads: {
    "quick-start": "Installez KOG en une commande, puis analysez n’importe quel dépôt git local en quelques secondes.",
    "review-radar": "Classez chaque fichier du Diff Scope actif par Risk Score afin de relire d’abord les changements les plus risqués.",
    "codebase-xray": "Explorez la santé globale du dépôt dans la 3D Code City ou la liste classée des Hotspots.",
    "risk-signals": "Cinq signaux déterministes et agnostiques au langage, additionnés en un Risk Score de 0 à 100 avec raisons auditables.",
    "mcp-server": "Exposez les Risk Scores, Hotspots et Review Notes en direct à vos agents IA via MCP stdio.",
    configuration: "Personnalisez la fenêtre de churn, les chemins ignorés et les Sensitive Zones avec un fichier .kog.toml optionnel.",
  },
  columns: {
    command: "Commande",
    behavior: "Comportement",
    defaults: "Par défaut",
    visual: "Canal visuel",
    meaning: "Métrique",
    signal: "Risk Signal",
    maxPoints: "Pts max",
    thresholds: "Seuils de calcul",
    tier: "Risk Tier",
    range: "Risk Score",
    tool: "Outil",
    parameters: "Paramètres",
    purpose: "Rôle",
    key: "Clé",
    type: "Type",
    defaultVal: "Défaut",
    description: "Description",
  },
  cliDescriptions: [
    "Scanne le dossier courant, écoute sur 127.0.0.1 sur un port libre choisi par l’OS et ouvre le navigateur.",
    "Scanne un dépôt et affiche l’URL locale loopback sans ouvrir le navigateur.",
    "Démarre l’interface web embarquée sur un port loopback précis sur 127.0.0.1.",
    "Lance le serveur MCP JSON-RPC sur stdio pour les agents de code IA.",
    "Télécharge la dernière GitHub Release pour votre plateforme, vérifie son SHA-256 et remplace le binaire sur place.",
  ],
  shortcutDescriptions: [
    "Passe au fichier suivant dans le classement Review Radar.",
    "Revient au fichier précédent dans le classement Review Radar.",
    "Bascule le Review State (relu / non relu) du fichier sélectionné.",
  ],
  xrayDescriptions: [
    "Regroupement par dossier (jusqu’à deux segments, ex. crates/kog-core) affiché comme un quartier.",
    "Taille du fichier mesurée en lignes de code non vides (LOC).",
    "Nombre de commits ayant touché le fichier sur la fenêtre de churn (90 jours par défaut).",
    "Dégradé du Risk Tier (low, medium, high) avec mise en évidence des fichiers du diff actif.",
  ],
  mcpToolDescriptions: [
    "Retourne les fichiers modifiés du Diff Scope actif classés par Risk Score, Risk Tier, raisons exactes, signaux et Review State.",
    "Retourne les principaux Hotspots du dépôt classés par Risk Score, filtrables par dossier ou Risk Signal dominant.",
    "Retourne le détail complet des Risk Signals, Risk Score, Risk Tier, Review State, Review Notes et diff unifié d’un fichier.",
    "Liste, supprime ou efface les Review Notes laissées dans Review Radar, pontées en direct depuis l’UI locale.",
  ],
  configDescriptions: [
    "Fenêtre d’historique git en jours utilisée pour calculer le Git Churn.",
    "Préfixes de chemins supplémentaires (relatifs au dépôt) ignorés lors du scan.",
    "Sous-chaînes de chemins en minuscules supplémentaires marquées comme Sensitive Zones.",
    "Si true, remplace les 16 motifs Sensitive Zone par défaut au lieu de les compléter.",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "Installation",
        body: "Installez le binaire unique précompilé pour macOS (Apple Silicon, Intel) ou Linux (x86_64, arm64), vérifié via le fichier checksums.txt de la release. Par défaut il s’installe dans ~/.local/bin (personnalisable via KOG_INSTALL_DIR) et se met à jour avec kog update.",
        note: "Le scan tourne 100 % en local : aucun code ni métadonnée de dépôt envoyé, zéro LLM et aucune écriture dans le dépôt scanné. Seul appel sortant : une vérification optionnelle des mises à jour sur GitHub Releases (KOG_NO_UPDATE_CHECK=1 la désactive).",
      },
      {
        id: "build-from-source",
        heading: "Compiler depuis les sources",
        body: "Vous préférez compiler localement ? KOG est distribué sous la forme d’un unique binaire Rust embarquant son interface web. Vous avez uniquement besoin de Bun et de Rust (stable).",
      },
      {
        id: "cli",
        heading: "Commandes & options CLI",
        body: "Exécutez kog dans n’importe quel dépôt git pour ouvrir l’interface locale, ou utilisez les options pour un usage sans navigateur ou sur port fixe.",
      },
    ],
    "review-radar": [
      {
        id: "diff-scope",
        heading: "Diff Scope & classement du risque",
        body: "Review Radar choisit automatiquement le Diff Scope working (modifications indexées et non indexées) si l’arbre est sale, sinon branch (branche courante vs branche par défaut). Un sélecteur permet de basculer à tout moment.",
        note: "Chaque fichier affiche son Risk Score, son Risk Tier et les raisons exactes et auditables qui expliquent ce score.",
      },
      {
        id: "shortcuts",
        heading: "Raccourcis clavier",
        body: "Relisez les diffs sans quitter le clavier. Review Radar suit le Review State de chaque fichier en mémoire durant la session.",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "Ajoutez des Review Notes sur un fichier ou une ligne pendant votre relecture. Elles restent en mémoire locale et sont transmises en direct à votre agent MCP pour correction immédiate.",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray projette chaque fichier du dépôt dans une ville 3D interactive (Three.js InstancedMesh) pour faire ressortir immédiatement les Hotspots et les fichiers en cours de modification.",
      },
      {
        id: "views",
        heading: "Hotspots & Command Palette",
        body: "Basculez de la 3D Code City à la liste classée des Hotspots dès que vous voulez des chiffres précis. Filtrez par District ou appuyez sur Cmd+K pour ouvrir la Command Palette.",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "Cinq signaux déterministes",
        body: "KOG calcule cinq Risk Signals indépendants du langage, sans parseur AST ni LLM. Les points sont additionnés et plafonnés à 100.",
      },
      {
        id: "tiers",
        heading: "Risk Tiers",
        body: "Chaque Risk Score correspond à un Risk Tier lisible pour prioriser rapidement la relecture.",
      },
      {
        id: "sensitive-defaults",
        heading: "Sensitive Zones par défaut",
        body: "Tout chemin contenant l’un de ces 16 motifs intégrés reçoit des points Sensitive Zone. Vous pouvez étendre ou remplacer cette liste dans .kog.toml.",
      },
    ],
    "mcp-server": [
      {
        id: "setup",
        heading: "Connecter votre agent de code IA",
        body: "Déclarez KOG comme serveur MCP stdio dans Claude Code, Cursor, Codex ou Antigravity pour que votre agent lise exactement les mêmes Risk Scores et Review Notes que vous.",
      },
      {
        id: "tools",
        heading: "Référence des outils",
        body: "kog mcp expose quatre outils déterministes en JSON-RPC sur stdio.",
      },
      {
        id: "live-bridge",
        heading: "Pont en direct avec l’UI",
        body: "Quand l’interface locale kog tourne sur le même dépôt, elle enregistre son port loopback dans un fichier de session privé utilisateur (permissions 0700). kog mcp relie alors automatiquement vos Review Notes et votre Review State via 127.0.0.1 sans rien écrire dans le dépôt.",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "Fichier .kog.toml optionnel",
        body: "Placez un fichier .kog.toml à la racine du dépôt pour ajuster la fenêtre de churn, ignorer des dossiers générés ou personnaliser les Sensitive Zones. Chaque clé est optionnelle.",
      },
      {
        id: "schema",
        heading: "Schéma & valeurs par défaut",
        body: "Tous les motifs de chemin sont normalisés en minuscules avec des barres obliques avant d’être comparés.",
      },
    ],
  },
};
