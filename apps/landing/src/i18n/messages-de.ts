import type { LandingMessages } from "./messages-en";

export const de: LandingMessages = {
  title: "KOG — Risiken erkennen, bevor du mergst",
  header: {
    home: "KOG Startseite",
    sections: "Abschnitte",
    agents: "Agenten",
    docs: "Docs",
    language: "Sprache",
  },
  hero: {
    title: "Risiken erkennen, bevor du mergst.",
    lead: "KOG ordnet jede Änderung nach Risiko und zeigt dein Repo als Stadt. Lokal, deterministisch, ein Binary.",
    install: "KOG installieren",
  },
  xray: {
    title: "Dein ganzes Repo als Stadt.",
    lead: "Districts sind Ordner. Höhe ist Churn. Farbe ist Risiko. Wechsle zur priorisierten Hotspot-Liste, wenn du Zahlen willst.",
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
    lead: "Kein Konto, keine Cloud, kein LLM. Vorgefertigte Binaries für macOS und Linux, per SHA-256 verifiziert.",
    copySteps: "Installationsbefehl kopieren",
    copyRun: "Startbefehl kopieren",
    runHint: "Starte es in einem beliebigen Git-Repo.",
    copied: "Kopiert",
  },
  footer: {
    license: "MIT oder Apache 2.0",
    docs: "Docs",
    legal: "Impressum",
    privacy: "Datenschutz",
    security: "Sicherheit",
    top: "Nach oben",
    product: "Produkt",
    resources: "Ressourcen",
    legalGroup: "Rechtliches",
  },
  pageTitles: {
    docs: "KOG Dokumentation",
    legal: "Impressum — KOG",
    privacy: "Datenschutz — KOG",
    security: "Sicherheit — KOG",
  },
  legalPages: {
    backHome: "Zurück zur Startseite",
    legal: {
      eyebrow: "Impressum",
      title: "Rechtliche Hinweise",
      lead: "Herausgeber, Open-Source-Lizenz und Hosting der KOG-Website.",
      sections: [
        {
          heading: "Herausgeber",
          body: "KOG ist ein Open-Source-Projekt, veröffentlicht und gepflegt von Bastien Cochet. Quellcode und Issue-Tracker liegen auf GitHub unter https://github.com/bstcoc/kog.",
        },
        {
          heading: "Open-Source-Lizenz",
          body: "KOG steht unter Dual-Lizenz (MIT oder Apache 2.0). Du kannst eine der beiden Lizenzen frei für Nutzung, Änderung oder Weitergabe wählen.",
        },
        {
          heading: "Hosting",
          body: "Diese statische Landing- und Dokumentationsseite wird von Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA gehostet.",
        },
      ],
    },
    privacy: {
      eyebrow: "Datenschutz",
      title: "Datenschutzerklärung",
      lead: "Dein Code und die Metadaten deines Repositorys bleiben strikt auf deinem Rechner. Keine Telemetrie, keine Tracker.",
      sections: [
        {
          heading: "KOG CLI & lokale Web-UI",
          body: "Scan und Analyse laufen 100 % lokal auf deinem Dateisystem und deiner .git-Historie: Weder Quellcode noch Repository-Metadaten verlassen deinen Rechner, keine Telemetrie oder Analytics, keine LLM-Aufrufe und keine Schreibzugriffe im gescannten Repository. Die einzige ausgehende Anfrage ist eine optionale HTTPS-Prüfung gegen GitHub Releases (github.com/bstcoc/kog), um eine neuere kog-Version zu erkennen; sie sendet nichts über deinen Code und lässt sich mit KOG_NO_UPDATE_CHECK=1 abschalten.",
        },
        {
          heading: "Website & Dokumentation",
          body: "Diese Website speichert ausschließlich localStorage[\"kog.locale\"] im Browser, um deine gewählte Sprache zu merken. Es gibt keine Werbe-Cookies, keine Drittanbieter-Tracker und keine Benutzerkonten.",
        },
      ],
    },
    security: {
      eyebrow: "Sicherheit",
      title: "Sicherheit & Schwachstellenmeldung",
      lead: "Eingebaute Schutzmaßnahmen für das lokale Scannen privater Repositorys.",
      sections: [
        {
          heading: "Nur Loopback-HTTP-Server",
          body: "kog bindet ausschließlich an 127.0.0.1 und gibt weder die UI noch /api/*-Endpunkte nach außen frei. Jede Anfrage prüft Host- und Origin-Header gegen DNS-Rebinding und CSRF und begrenzt den Request-Body auf 1 MiB.",
        },
        {
          heading: "Dateisystem- & Git-Isolation",
          body: "KOG kanonisiert das Repository-Root, lehnt Symlinks und Path-Traversal ab und ruft git mit --literal-pathspecs sowie strikter Argumenttrennung auf. Temporäre MCP-Bridge-Dateien liegen in einem benutzerprivaten 0700-Verzeichnis.",
        },
        {
          heading: "Schwachstelle melden",
          body: "Öffne kein öffentliches Issue für Sicherheitsprobleme. Nutze die private Schwachstellenmeldung auf GitHub unter https://github.com/bstcoc/kog (Security -> Report a vulnerability) mit Reproduktionsschritten und Auswirkung. Rückmeldung erfolgt innerhalb von 72 Stunden.",
        },
      ],
    },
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
