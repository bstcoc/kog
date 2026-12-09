import type { DocsMessages } from "./docs-types";

export const docsDe: DocsMessages = {
  navLabel: "Dokumentation",
  onThisPage: "Auf dieser Seite",
  previous: "Zurück",
  next: "Weiter",
  copySnippet: "Code kopieren",
  groups: {
    start: "Einstieg",
    learn: "Konzepte",
    reference: "Referenz",
  },
  titles: {
    "quick-start": "Schnellstart",
    "review-radar": "Review Radar",
    "codebase-xray": "Codebase X-Ray",
    "risk-signals": "Risk Signals",
    "mcp-server": "MCP-Server",
    configuration: "Konfiguration",
  },
  leads: {
    "quick-start": "Installiere KOG mit einem Befehl und prüfe jedes lokale Git-Repository in Sekunden.",
    "review-radar": "Sortiere jede geänderte Datei im aktiven Diff Scope nach Risk Score, um die riskantesten Änderungen zuerst zu prüfen.",
    "codebase-xray": "Erkunde die Gesundheit des gesamten Repositorys in der 3D Code City oder der priorisierten Hotspots-Liste.",
    "risk-signals": "Fünf deterministische, sprachunabhängige Signale ergeben einen Risk Score von 0–100 mit nachvollziehbaren Gründen.",
    "mcp-server": "Stelle KI-Coding-Agenten Risk Scores, Hotspots und Live-Review Notes über MCP stdio bereit.",
    configuration: "Passe Churn-Zeitraum, ignorierte Pfade und Sensitive Zones über eine optionale .kog.toml an.",
  },
  columns: {
    command: "Befehl",
    behavior: "Verhalten",
    defaults: "Standard",
    visual: "Visueller Kanal",
    meaning: "Metrik",
    signal: "Risk Signal",
    maxPoints: "Max. Pkt.",
    thresholds: "Schwellenwerte",
    tier: "Risk Tier",
    range: "Risk Score",
    tool: "Werkzeug",
    parameters: "Parameter",
    purpose: "Zweck",
    key: "Schlüssel",
    type: "Typ",
    defaultVal: "Standard",
    description: "Beschreibung",
  },
  cliDescriptions: [
    "Scannt das aktuelle Verzeichnis, bindet 127.0.0.1 an einen freien OS-Port und öffnet den Browser.",
    "Scannt ein Repository und gibt die lokale Loopback-URL aus, ohne den Browser zu starten.",
    "Bindet die eingebettete Web-UI an einen festen Loopback-Port auf 127.0.0.1.",
    "Startet den JSON-RPC-MCP-Server über stdio für KI-Coding-Agenten.",
    "Lädt das neueste GitHub Release für deine Plattform, prüft die SHA-256-Prüfsumme und ersetzt das Binary direkt.",
  ],
  shortcutDescriptions: [
    "Springt zur nächsten gerankten Datei im Review Radar.",
    "Springt zur vorherigen gerankten Datei im Review Radar.",
    "Schaltet den Review State (geprüft / ungeprüft) der ausgewählten Datei um.",
  ],
  xrayDescriptions: [
    "Ordnergruppierung (bis zu zwei Pfadsegmente, z. B. crates/kog-core) als Stadtblock dargestellt.",
    "Dateigröße gemessen in nicht-leeren Codezeilen (LOC).",
    "Anzahl der Commits auf dieser Datei im Churn-Zeitraum (Standard 90 Tage).",
    "Risk-Tier-Farbskala (low, medium, high) mit Hervorhebung geänderter Dateien im aktiven Diff.",
  ],
  mcpToolDescriptions: [
    "Liefert geänderte Dateien im aktiven Diff Scope sortiert nach Risk Score, Risk Tier, genauen Gründen, Signalen und Review State.",
    "Liefert die größten Repository-Hotspots nach Risk Score, filterbar nach Verzeichnispräfix oder Risk Signal.",
    "Liefert die vollständige Risk-Signal-Aufschlüsselung, Risk Score, Risk Tier, Review State, Review Notes und Unified Diff einer Datei.",
    "Listet, löscht oder leert menschliche Review Notes aus dem Review Radar, live überbrückt aus der laufenden UI.",
  ],
  configDescriptions: [
    "Git-Verlaufszeitraum in Tagen für die Berechnung von Git Churn.",
    "Zusätzliche repository-relative Pfadpräfixe, die beim Scannen übersprungen werden.",
    "Zusätzliche klein geschriebene Pfad-Teilstrings für Sensitive Zones.",
    "Bei true werden die 16 eingebauten Sensitive-Zone-Muster ersetzt statt ergänzt.",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "Installation",
        body: "Installiere das vorgefertigte Einzel-Binary für macOS (Apple Silicon, Intel) oder Linux (x86_64, arm64), verifiziert anhand der Release-Datei checksums.txt. Standardmäßig landet es in ~/.local/bin (überschreibbar mit KOG_INSTALL_DIR) und aktualisiert sich per kog update.",
        note: "Der Scan läuft 100 % lokal: kein Code und keine Repository-Metadaten werden versendet, keine LLMs und keine Schreibzugriffe im gescannten Repository. Einziger ausgehender Aufruf ist eine optionale Update-Prüfung gegen GitHub Releases (KOG_NO_UPDATE_CHECK=1 schaltet sie ab).",
      },
      {
        id: "build-from-source",
        heading: "Aus dem Quellcode bauen",
        body: "Lieber lokal kompilieren? KOG wird als einzelnes Rust-Binary mit eingebetteter Web-UI gebaut. Du benötigst lediglich Bun und eine aktuelle Rust-Toolchain.",
      },
      {
        id: "cli",
        heading: "CLI-Befehle & Flags",
        body: "Starte kog in einem beliebigen Git-Repository für die lokale UI oder nutze Flags für Headless-Starts und feste Ports.",
      },
    ],
    "review-radar": [
      {
        id: "diff-scope",
        heading: "Diff Scope & Risiko-Ranking",
        body: "Review Radar wählt automatisch den working Diff Scope (staged + unstaged), wenn Änderungen vorliegen, und sonst branch (aktueller Branch gegen Standard-Branch). Der Scope lässt sich jederzeit in der UI umschalten.",
        note: "Jede Datei zeigt ihren Risk Score, ihr Risk Tier und die exakten, prüfbaren Gründe.",
      },
      {
        id: "shortcuts",
        heading: "Tastatur-Workflow",
        body: "Prüfe Diffs komplett über die Tastatur. Review Radar merkt sich den Review State pro Datei im Arbeitsspeicher.",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "Hinterlasse Review Notes auf Datei- oder Zeilenebene. Sie bleiben lokal im Speicher und werden live an verbundene MCP-Agenten weitergereicht.",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray bildet jede Datei als interaktive Three.js-InstancedMesh-Stadt ab, sodass Hotspots und aktive Änderungen sofort auffallen.",
      },
      {
        id: "views",
        heading: "Hotspots & Command Palette",
        body: "Wechsle von der 3D Code City zur priorisierten Hotspots-Liste, sobald du exakte Zahlen brauchst. Filtere nach District oder öffne mit Cmd+K die Command Palette.",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "Fünf deterministische Signale",
        body: "KOG berechnet fünf sprachunabhängige Risk Signals pro Datei ohne AST-Parser oder LLMs. Die Punkte werden addiert und bei 100 gedeckelt.",
      },
      {
        id: "tiers",
        heading: "Risk Tiers",
        body: "Jeder Risk Score wird für die schnelle Triage einem Risk Tier zugeordnet.",
      },
      {
        id: "sensitive-defaults",
        heading: "Eingebaute Sensitive Zones",
        body: "Jeder Pfad mit einem oder mehreren dieser 16 Standardmuster erhält Sensitive-Zone-Punkte. In .kog.toml lässt sich die Liste erweitern oder ersetzen.",
      },
    ],
    "mcp-server": [
      {
        id: "setup",
        heading: "KI-Coding-Agent verbinden",
        body: "Binde KOG als stdio-MCP-Server in Claude Code, Cursor, Codex oder Antigravity ein, damit dein Agent dieselben Risk Scores und Review Notes sieht.",
      },
      {
        id: "tools",
        heading: "Werkzeug-Referenz",
        body: "kog mcp stellt vier deterministische Werkzeuge über JSON-RPC stdio bereit.",
      },
      {
        id: "live-bridge",
        heading: "Live-UI-Bridge",
        body: "Läuft die lokale kog-UI für dasselbe Repository, registriert sie ihren Loopback-Port in einer benutzerprivaten Temp-Datei (0700). kog mcp überbrückt Review Notes und Review State automatisch über 127.0.0.1, ohne etwas ins Repo zu schreiben.",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "Optionale .kog.toml",
        body: "Lege eine .kog.toml im Repository-Root an, um den Churn-Zeitraum anzupassen, generierte Ordner zu ignorieren oder Sensitive Zones zu definieren. Alle Schlüssel sind optional.",
      },
      {
        id: "schema",
        heading: "Schema & Standardwerte",
        body: "Alle Pfadmuster werden vor dem Abgleich in Kleinbuchstaben mit Schrägstrichen normalisiert.",
      },
    ],
  },
};
