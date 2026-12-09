import type { LandingMessages } from "./messages-en";

export const es: LandingMessages = {
  title: "KOG — Detecta el riesgo antes de hacer merge",
  header: {
    home: "Inicio de KOG",
    sections: "Secciones",
    agents: "Agentes",
    language: "Idioma",
  },
  hero: {
    title: "Detecta el riesgo antes de hacer merge.",
    lead: "KOG ordena cada cambio por riesgo y dibuja tu repo como una ciudad. Local, determinista, un solo binario.",
    install: "Instalar KOG",
  },
  xray: {
    title: "Todo tu repo, como una ciudad.",
    lead: "Los Districts son carpetas. La altura es el churn. El color es el riesgo. Cambia a la tabla ordenable o a la lista de Hotspots cuando quieras cifras.",
    cityLabel:
      "Code City en 3D: los Districts son carpetas, la altura es el churn de 90 días, el color es el riesgo, los tejados azules son archivos del diff actual",
    hotspotMeta: "24 commits en 90 días · 812 LOC · sin test asociado",
    legendRisk: "Riesgo",
    legendInDiff: "En el diff actual",
    legendHeight: "Altura = churn de 90 días",
    signals: [
      { name: "Git Churn", detail: "Commits que tocaron el archivo en los últimos 90 días." },
      { name: "Size & Indentation", detail: "LOC no vacías y profundidad de indentación, sin importar el lenguaje." },
      { name: "Diff Magnitude", detail: "Líneas añadidas y eliminadas, y la tasa de reescritura del cambio." },
      { name: "Test Pairing", detail: "Si existe un test hermano y si el diff lo actualizó." },
      { name: "Sensitive Zones", detail: "auth, migraciones, esquemas, pagos, workflows de CI, manifiestos." },
    ],
  },
  radar: {
    title: "Revisa primero el archivo más arriesgado.",
    lead: "Cada archivo modificado recibe un Risk Score y las razones exactas que lo explican.",
    reasons: [
      "Sensitive Zone · ningún test actualizado",
      "Migración · esquema de facturación",
      "Tasa de reescritura 0,62 · Hotspot",
      "31 commits en 90 días",
      "Cambio en el pipeline de CI",
      "Anidamiento profundo · 6 niveles",
      "Test asociado actualizado",
      "Solo documentación",
    ],
  },
  agents: {
    eyebrow: "Servidor MCP integrado",
    title: "Tus agentes leen el mismo mapa.",
    lead: "da a tu agente los Risk Scores y las Review Notes que dejas en la interfaz.",
    agentName: "Tu agente",
    prompt: "Antes de editar, revisa qué es arriesgado y lee mis Review Notes.",
    toolPurposes: [
      "Cambios ordenados por Risk Score",
      "Risk Signals, notas y diff de un archivo",
      "Las Review Notes que dejaste",
      "Hotspots del repositorio",
    ],
  },
  install: {
    eyebrow: "Instalación",
    title: "Local. Determinista. Un solo binario.",
    lead: "Sin cuenta, sin nube, sin LLM. Se compila desde el código fuente con Bun y Rust.",
    copySteps: "Copiar los pasos de instalación",
    copyRun: "Copiar el comando de ejecución",
    runHint: "Ejecútalo en cualquier repo git.",
    copied: "Copiado",
  },
  footer: {
    license: "MIT o Apache 2.0",
    top: "Arriba",
  },
  llms: {
    tooltip: "llms.txt — Contexto para agentes IA",
    triggerLabel: "Ver llms.txt para agentes IA",
    title: "llms.txt",
    subtitle: "Referencia compacta y verificable de KOG escrita para agentes IA.",
    copy: "Copiar llms.txt",
    openRaw: "Abrir sin formato",
    close: "Cerrar",
    loading: "Cargando llms.txt…",
    error: "No se pudo cargar llms.txt.",
  },
};
