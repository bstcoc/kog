export const en = {
  title: "KOG — Know what’s risky before you merge",
  header: {
    home: "KOG home",
    sections: "Sections",
    agents: "Agents",
    docs: "Docs",
    language: "Language",
  },
  hero: {
    title: "Know what’s risky before you merge.",
    lead: "KOG ranks every scanned change by risk and maps your repo as a city. Local, deterministic, one binary.",
    install: "Install KOG",
  },
  xray: {
    title: "Your whole repo, as a city.",
    lead: "Districts are folders. Height is churn + risk. Color is risk. Switch to the ranked Hotspots list when you want numbers.",
    cityLabel:
      "3D Code City: Districts are folders, height is configurable logarithmic churn plus Risk Score, color is risk, blue roofs are files in the current diff",
    hotspotMeta: "24 commits in 90 days · 812 LOC · no paired test",
    legendRisk: "Risk",
    legendInDiff: "In current diff",
    legendHeight: "Height = churn + risk",
    signals: [
      { name: "Git Churn", detail: "Commits touching the file over the churn window (default 90 days)." },
      { name: "Size & Indentation", detail: "Non-empty LOC plus language-agnostic indentation depth." },
      { name: "Diff Magnitude", detail: "Lines added and deleted, and the rewrite ratio of the change." },
      { name: "Test Pairing", detail: "Whether a paired test exists and whether the diff updated it." },
      { name: "Sensitive Zones", detail: "auth, migrations, schemas, payments, CI workflows, manifests." },
    ],
  },
  radar: {
    title: "Review the riskiest file first.",
    lead: "Every scanned changed file gets a Risk Score and the available reasons behind it.",
    reasons: [
      "Sensitive Zone · no test updated",
      "Migration · billing schema",
      "Rewrite ratio 0.62 · Hotspot",
      "31 commits in 90 days",
      "CI pipeline change",
      "Deep nesting · 6 levels",
      "Paired test updated",
      "Docs only",
    ],
  },
  agents: {
    eyebrow: "Built-in MCP server",
    title: "Your agents read the same map.",
    lead: "gives your agent the Risk Scores and the Review Notes you leave in the UI.",
    agentName: "Your agent",
    prompt: "Before editing, check what is risky and read my Review Notes.",
    toolPurposes: [
      "Changes ranked by Risk Score",
      "Risk Signals, notes and diff for one file",
      "The Review Notes you left",
      "Repository Hotspots",
    ],
  },
  install: {
    eyebrow: "Install",
    title: "Local. Deterministic. One binary.",
    lead: "No account, no cloud, no LLM. Prebuilt binaries for macOS and Linux, verified with SHA-256.",
    copySteps: "Copy install command",
    copyRun: "Copy run command",
    runHint: "Run it in any git repo.",
    copied: "Copied",
  },
  footer: {
    license: "MIT or Apache 2.0",
    docs: "Docs",
    legal: "Legal",
    privacy: "Privacy",
    security: "Security",
    top: "Top",
    product: "Product",
    resources: "Resources",
    legalGroup: "Legal",
  },
  pageTitles: {
    docs: "KOG Docs",
    legal: "Legal Notice — KOG",
    privacy: "Privacy — KOG",
    security: "Security — KOG",
  },
  legalPages: {
    backHome: "Back to home",
    legal: {
      eyebrow: "Legal Notice",
      title: "Legal information",
      lead: "Publisher, open-source licensing, and hosting details for KOG.",
      sections: [
        {
          heading: "Publisher",
          body: "KOG is an open-source project published and maintained by Bastien Cochet. Source code and issue tracker are hosted on GitHub at https://github.com/bstcoc/kog.",
        },
        {
          heading: "Open-source license",
          body: "KOG is dual-licensed under the MIT License and the Apache License, Version 2.0. You may choose either license when using, modifying, or redistributing the software.",
        },
        {
          heading: "Hosting",
          body: "This static documentation and landing website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA.",
        },
      ],
    },
    privacy: {
      eyebrow: "Privacy",
      title: "Privacy policy",
      lead: "Your code and repository metadata stay strictly on your machine. Zero telemetry, zero trackers.",
      sections: [
        {
          heading: "KOG CLI & local web UI",
          body: "Scanning and analysis run 100% locally against your filesystem and .git history: no source code or repository metadata ever leaves your machine, with zero telemetry or analytics, zero LLM calls, and zero writes into the scanned repository. Outbound HTTPS requests go only to GitHub Releases (github.com/bstcoc/kog): an automatic background check while the UI runs (sends nothing about your code; KOG_NO_UPDATE_CHECK=1 disables it), and a release download only when you explicitly run kog update or click Update.",
        },
        {
          heading: "Landing & documentation website",
          body: "This website stores only one browser key — localStorage[\"kog.locale\"] — to remember your chosen display language. It uses zero advertising cookies, zero third-party analytics trackers, and requires no user account.",
        },
      ],
    },
    security: {
      eyebrow: "Security",
      title: "Security & vulnerability reporting",
      lead: "Defense-in-depth protections for scanning private repositories locally.",
      sections: [
        {
          heading: "Loopback-only HTTP server",
          body: "kog binds exclusively to 127.0.0.1 and never exposes the local UI or /api/* endpoints to external network interfaces. Every HTTP request validates Host and Origin headers to prevent DNS rebinding and CSRF, and enforces a 1 MiB request body limit.",
        },
        {
          heading: "Filesystem & git isolation",
          body: "KOG canonicalizes the repository root, rejects symlinks and path traversal outside the scanned root, and invokes git with --literal-pathspecs and strict argument separation. Temporary MCP bridge session files are stored in a user-private 0700 directory.",
        },
        {
          heading: "Reporting a vulnerability",
          body: "Do not open a public issue for a security vulnerability. Use GitHub private vulnerability reporting on https://github.com/bstcoc/kog (Security -> Report a vulnerability) with reproduction steps and impact. You will receive an acknowledgement within 72 hours.",
        },
      ],
    },
  },
  llms: {
    tooltip: "llms.txt — Agent-ready context",
    triggerLabel: "View llms.txt for AI agents",
    title: "llms.txt",
    subtitle: "Compact, verifiable KOG reference written for AI agents.",
    copy: "Copy llms.txt",
    openRaw: "Open raw",
    close: "Close",
    loading: "Loading llms.txt…",
    error: "Unable to load llms.txt.",
  },
};

export type LandingMessages = typeof en;
