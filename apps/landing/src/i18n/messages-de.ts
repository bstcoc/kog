import type { LandingMessages } from "./messages-en";

export const de: LandingMessages = {
  title: "KOG — Risiken erkennen, bevor du mergst",
  header: {
    home: "KOG Startseite",
    sections: "Abschnitte",
    agents: "Agenten",
    language: "Sprache",
  },
  hero: {
    title: "Risiken erkennen, bevor du mergst.",
    lead: "KOG ordnet jede Änderung nach Risiko und zeigt dein Repo als Stadt. Lokal, deterministisch, ein Binary.",
    install: "KOG installieren",
  },
  xray: {
    title: "Dein ganzes Repo als Stadt.",
    lead: "Districts sind Ordner. Höhe ist Churn. Farbe ist Risiko. Wechsle zur sortierbaren Tabelle oder zur Hotspot-Liste, wenn du Zahlen willst.",
    cityLabel:
      "3D Code City: Districts sind Ordner, die Höhe ist der 90-Tage-Churn, die Farbe ist das Risiko, blaue Dächer sind Dateien im aktuellen Diff",
    hotspotMeta: "24 Commits in 90 Tagen · 812 LOC · kein gepaarter Test",
    legendRisk: "Risiko",
    legendInDiff: "Im aktuellen Diff",
    legendHeight: "Höhe = 90-Tage-Churn",
    signals: [
      { name: "Git Churn", detail: "Commits, die die Datei in den letzten 90 Tagen geändert haben." },
      { name: "Size & Indentation", detail: "Nicht-leere LOC plus sprachunabhängige Einrückungstiefe." },
      { name: "Diff Magnitude", detail: "Hinzugefügte und gelöschte Zeilen sowie die Rewrite-Ratio der Änderung." },
      { name: "Test Pairing", detail: "Ob ein benachbarter Test existiert und ob der Diff ihn aktualisiert hat." },
      { name: "Sensitive Zones", detail: "Auth, Migrationen, Schemas, Zahlungen, CI-Workflows, Manifeste." },
    ],
  },
  radar: {
    title: "Prüfe die riskanteste Datei zuerst.",
    lead: "Jede geänderte Datei erhält einen Risk Score und die genauen Gründe dafür.",
    reasons: [
      "Sensitive Zone · kein Test aktualisiert",
      "Migration · Billing-Schema",
      "Rewrite-Ratio 0,62 · Hotspot",
      "31 Commits in 90 Tagen",
      "Änderung an der CI-Pipeline",
      "Tiefe Verschachtelung · 6 Ebenen",
      "Gepaarter Test aktualisiert",
      "Nur Dokumentation",
    ],
  },
  agents: {
    eyebrow: "Integrierter MCP-Server",
    title: "Deine Agenten lesen dieselbe Karte.",
    lead: "gibt deinem Agenten die Risk Scores und die Review Notes, die du in der UI hinterlässt.",
    agentName: "Dein Agent",
    prompt: "Prüfe vor dem Bearbeiten, was riskant ist, und lies meine Review Notes.",
    toolPurposes: [
      "Änderungen nach Risk Score geordnet",
      "Risk Signals, Notizen und Diff einer Datei",
      "Die Review Notes, die du hinterlassen hast",
      "Hotspots des Repositorys",
    ],
  },
  install: {
    eyebrow: "Installation",
    title: "Lokal. Deterministisch. Ein Binary.",
    lead: "Kein Konto, keine Cloud, kein LLM. Wird mit Bun und Rust aus dem Quellcode gebaut.",
    copySteps: "Installationsschritte kopieren",
    copyRun: "Startbefehl kopieren",
    runHint: "Starte es in einem beliebigen Git-Repo.",
    copied: "Kopiert",
  },
  footer: {
    license: "MIT oder Apache 2.0",
    top: "Nach oben",
  },
  llms: {
    tooltip: "llms.txt — Kontext für KI-Agenten",
    triggerLabel: "llms.txt für KI-Agenten anzeigen",
    title: "llms.txt",
    subtitle: "Kompakte, überprüfbare KOG-Referenz für KI-Agenten.",
    copy: "llms.txt kopieren",
    openRaw: "Rohdatei öffnen",
    close: "Schließen",
    loading: "llms.txt wird geladen…",
    error: "llms.txt konnte nicht geladen werden.",
  },
};
