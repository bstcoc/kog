import type { LandingMessages } from "./messages-en";

export const fr: LandingMessages = {
  title: "KOG — Repérez le risque avant de merger",
  header: {
    home: "Accueil KOG",
    sections: "Sections",
    agents: "Agents",
    docs: "Docs",
    language: "Langue",
  },
  hero: {
    title: "Repérez le risque avant de merger.",
    lead: "KOG classe chaque changement par risque et dessine votre repo comme une ville. Local, déterministe, un seul binaire.",
    install: "Installer KOG",
  },
  xray: {
    title: "Tout votre repo, en ville.",
    lead: "Les Districts sont des dossiers. La hauteur, c’est le churn. La couleur, c’est le risque. Passez à la liste classée des Hotspots quand vous voulez des chiffres.",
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
    lead: "Pas de compte, pas de cloud, pas de LLM. Binaires précompilés pour macOS et Linux, vérifiés en SHA-256.",
    copySteps: "Copier la commande d’installation",
    copyRun: "Copier la commande de lancement",
    runHint: "Lancez-le dans n’importe quel repo git.",
    copied: "Copié",
  },
  footer: {
    license: "MIT ou Apache 2.0",
    docs: "Docs",
    legal: "Mentions légales",
    privacy: "Confidentialité",
    security: "Sécurité",
    top: "Haut de page",
    product: "Produit",
    resources: "Ressources",
    legalGroup: "Juridique",
  },
  pageTitles: {
    docs: "Documentation KOG",
    legal: "Mentions légales — KOG",
    privacy: "Confidentialité — KOG",
    security: "Sécurité — KOG",
  },
  legalPages: {
    backHome: "Retour à l’accueil",
    legal: {
      eyebrow: "Mentions légales",
      title: "Mentions légales",
      lead: "Éditeur, licence open-source et hébergement du site KOG.",
      sections: [
        {
          heading: "Éditeur",
          body: "KOG est un projet open-source édité et maintenu par Bastien Cochet. Le code source et le suivi des tickets sont hébergés sur GitHub à l’adresse https://github.com/bstcoc/kog.",
        },
        {
          heading: "Licence open-source",
          body: "KOG est distribué sous double licence MIT ou Apache 2.0. Vous pouvez choisir librement l’une ou l’autre pour utiliser, modifier ou redistribuer le logiciel.",
        },
        {
          heading: "Hébergement",
          body: "Ce site statique (landing et documentation) est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.",
        },
      ],
    },
    privacy: {
      eyebrow: "Confidentialité",
      title: "Politique de confidentialité",
      lead: "Votre code et les métadonnées de votre dépôt restent strictement sur votre machine. Zéro télémétrie, zéro traceur.",
      sections: [
        {
          heading: "CLI KOG & interface locale",
          body: "Le scan et l’analyse s’exécutent 100 % en local sur votre système de fichiers et votre historique .git : aucun code source ni aucune métadonnée de dépôt ne quitte votre machine, zéro télémétrie ni analytique, zéro appel à un LLM et aucune écriture dans le dépôt scanné. La seule requête sortante est une vérification HTTPS optionnelle auprès de GitHub Releases (github.com/bstcoc/kog) pour détecter une nouvelle version de kog ; elle n’envoie rien sur votre code et KOG_NO_UPDATE_CHECK=1 la désactive.",
        },
        {
          heading: "Site web & documentation",
          body: "Ce site n’enregistre qu’une seule clé locale — localStorage[\"kog.locale\"] — afin de mémoriser votre langue d’affichage. Aucun cookie publicitaire, aucun traceur tiers et aucun compte utilisateur ne sont utilisés.",
        },
      ],
    },
    security: {
      eyebrow: "Sécurité",
      title: "Sécurité & signalement de vulnérabilité",
      lead: "Protections intégrées pour analyser vos dépôts privés en toute confiance.",
      sections: [
        {
          heading: "Serveur HTTP loopback uniquement",
          body: "kog écoute exclusivement sur 127.0.0.1 et n’expose jamais l’interface locale ni les endpoints /api/* sur le réseau externe. Chaque requête valide les en-têtes Host et Origin contre le DNS rebinding et le CSRF, avec une limite de corps fixée à 1 MiB.",
        },
        {
          heading: "Isolation fichiers & git",
          body: "KOG canonicalise la racine du dépôt, rejette les liens symboliques et toute traversée de chemin hors racine, et invoque git avec --literal-pathspecs et séparation stricte des arguments. Le pont de session MCP utilise un dossier temporaire privé (0700).",
        },
        {
          heading: "Signaler une vulnérabilité",
          body: "N’ouvrez pas d’issue publique pour un problème de sécurité. Utilisez le signalement privé GitHub sur https://github.com/bstcoc/kog (Security -> Report a vulnerability) en joignant les étapes de reproduction et l’impact. Un accusé de réception est envoyé sous 72 heures.",
        },
      ],
    },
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
