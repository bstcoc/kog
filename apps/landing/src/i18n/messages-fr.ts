import type { LandingMessages } from "./messages-en";

export const fr: LandingMessages = {
  title: "KOG — Repérez le risque avant de merger",
  header: {
    home: "Accueil KOG",
    sections: "Sections",
    agents: "Agents",
    language: "Langue",
  },
  hero: {
    title: "Repérez le risque avant de merger.",
    lead: "KOG classe chaque changement par risque et dessine votre repo comme une ville. Local, déterministe, un seul binaire.",
    install: "Installer KOG",
  },
  xray: {
    title: "Tout votre repo, en ville.",
    lead: "Les Districts sont des dossiers. La hauteur, c’est le churn. La couleur, c’est le risque. Passez au tableau triable ou à la liste des Hotspots quand vous voulez des chiffres.",
    cityLabel:
      "Code City en 3D : les Districts sont des dossiers, la hauteur est le churn sur 90 jours, la couleur est le risque, les toits bleus sont les fichiers du diff courant",
    hotspotMeta: "24 commits en 90 jours · 812 LOC · aucun test associé",
    legendRisk: "Risque",
    legendInDiff: "Dans le diff courant",
    legendHeight: "Hauteur = churn sur 90 jours",
    signals: [
      { name: "Git Churn", detail: "Commits ayant touché le fichier au cours des 90 derniers jours." },
      { name: "Size & Indentation", detail: "LOC non vides et profondeur d’indentation, quel que soit le langage." },
      { name: "Diff Magnitude", detail: "Lignes ajoutées et supprimées, et taux de réécriture du changement." },
      { name: "Test Pairing", detail: "Existence d’un test voisin et mise à jour de ce test par le diff." },
      { name: "Sensitive Zones", detail: "auth, migrations, schémas, paiements, workflows CI, manifestes." },
    ],
  },
  radar: {
    title: "Relisez d’abord le fichier le plus risqué.",
    lead: "Chaque fichier modifié reçoit un Risk Score et les raisons exactes qui le justifient.",
    reasons: [
      "Sensitive Zone · aucun test mis à jour",
      "Migration · schéma de facturation",
      "Taux de réécriture 0,62 · Hotspot",
      "31 commits en 90 jours",
      "Changement du pipeline CI",
      "Imbrication profonde · 6 niveaux",
      "Test associé mis à jour",
      "Documentation uniquement",
    ],
  },
  agents: {
    eyebrow: "Serveur MCP intégré",
    title: "Vos agents lisent la même carte.",
    lead: "donne à votre agent les Risk Scores et les Review Notes que vous laissez dans l’interface.",
    agentName: "Votre agent",
    prompt: "Avant de modifier, vérifie ce qui est risqué et lis mes Review Notes.",
    toolPurposes: [
      "Changements classés par Risk Score",
      "Risk Signals, notes et diff d’un fichier",
      "Les Review Notes que vous avez laissées",
      "Hotspots du repository",
    ],
  },
  install: {
    eyebrow: "Installation",
    title: "Local. Déterministe. Un seul binaire.",
    lead: "Pas de compte, pas de cloud, pas de LLM. Se compile depuis les sources avec Bun et Rust.",
    copySteps: "Copier les étapes d’installation",
    copyRun: "Copier la commande de lancement",
    runHint: "Lancez-le dans n’importe quel repo git.",
    copied: "Copié",
  },
  footer: {
    license: "MIT ou Apache 2.0",
    top: "Haut de page",
  },
  llms: {
    tooltip: "llms.txt — Contexte pour agents IA",
    triggerLabel: "Afficher llms.txt pour les agents IA",
    title: "llms.txt",
    subtitle: "Référence KOG compacte et vérifiable rédigée pour les agents IA.",
    copy: "Copier llms.txt",
    openRaw: "Ouvrir brut",
    close: "Fermer",
    loading: "Chargement de llms.txt…",
    error: "Impossible de charger llms.txt.",
  },
};
