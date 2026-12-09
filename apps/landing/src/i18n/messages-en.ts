export const en = {
  title: "KOG — Know what’s risky before you merge",
  header: {
    home: "KOG home",
    sections: "Sections",
    agents: "Agents",
    language: "Language",
  },
  hero: {
    title: "Know what’s risky before you merge.",
    lead: "KOG ranks every change by risk and maps your repo as a city. Local, deterministic, one binary.",
    install: "Install KOG",
  },
  xray: {
    title: "Your whole repo, as a city.",
    lead: "Districts are folders. Height is churn. Color is risk. Switch to the sortable Table or the Hotspots list when you want numbers.",
    cityLabel:
      "3D Code City: Districts are folders, height is 90-day churn, color is risk, blue roofs are files in the current diff",
    hotspotMeta: "24 commits in 90 days · 812 LOC · no paired test",
    legendRisk: "Risk",
    legendInDiff: "In current diff",
    legendHeight: "Height = 90-day churn",
    signals: [
      { name: "Git Churn", detail: "Commits touching the file over the last 90 days." },
      { name: "Size & Indentation", detail: "Non-empty LOC plus language-agnostic indentation depth." },
      { name: "Diff Magnitude", detail: "Lines added and deleted, and the rewrite ratio of the change." },
      { name: "Test Pairing", detail: "Whether a sibling test exists and whether the diff updated it." },
      { name: "Sensitive Zones", detail: "auth, migrations, schemas, payments, CI workflows, manifests." },
    ],
  },
  radar: {
    title: "Review the riskiest file first.",
    lead: "Every changed file gets a Risk Score and the exact reasons behind it.",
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
    lead: "No account, no cloud, no LLM. Builds from source with Bun and Rust.",
    copySteps: "Copy install steps",
    copyRun: "Copy run command",
    runHint: "Run it in any git repo.",
    copied: "Copied",
  },
  footer: {
    license: "MIT or Apache 2.0",
    top: "Top",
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
