import type { LandingMessages } from "./messages-en";

export const es: LandingMessages = {
  title: "KOG — Detecta el riesgo antes de hacer merge",
  header: {
    home: "Inicio de KOG",
    sections: "Secciones",
    agents: "Agentes",
    docs: "Docs",
    language: "Idioma",
  },
  hero: {
    title: "Detecta el riesgo antes de hacer merge.",
    lead: "KOG ordena cada cambio por riesgo y dibuja tu repo como una ciudad. Local, determinista, un solo binario.",
    install: "Instalar KOG",
  },
  xray: {
    title: "Todo tu repo, como una ciudad.",
    lead: "Los Districts son carpetas. La altura es el churn. El color es el riesgo. Cambia a la lista clasificada de Hotspots cuando quieras cifras.",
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
    lead: "Sin cuenta, sin nube, sin LLM. Binarios precompilados para macOS y Linux, verificados con SHA-256.",
    copySteps: "Copiar el comando de instalación",
    copyRun: "Copiar el comando de ejecución",
    runHint: "Ejecútalo en cualquier repo git.",
    copied: "Copiado",
  },
  footer: {
    license: "MIT o Apache 2.0",
    docs: "Docs",
    legal: "Aviso legal",
    privacy: "Privacidad",
    security: "Seguridad",
    top: "Arriba",
    product: "Producto",
    resources: "Recursos",
    legalGroup: "Legal",
  },
  pageTitles: {
    docs: "Documentación de KOG",
    legal: "Aviso legal — KOG",
    privacy: "Privacidad — KOG",
    security: "Seguridad — KOG",
  },
  legalPages: {
    backHome: "Volver al inicio",
    legal: {
      eyebrow: "Aviso legal",
      title: "Información legal",
      lead: "Editor, licencia open-source y alojamiento del sitio de KOG.",
      sections: [
        {
          heading: "Editor",
          body: "KOG es un proyecto de código abierto publicado y mantenido por Bastien Cochet. El código fuente y el seguimiento de incidencias se alojan en GitHub en https://github.com/bstcoc/kog.",
        },
        {
          heading: "Licencia open-source",
          body: "KOG se distribuye bajo doble licencia MIT o Apache 2.0. Puedes elegir cualquiera de las dos licencias para usar, modificar o redistribuir el software.",
        },
        {
          heading: "Alojamiento",
          body: "Este sitio estático de presentación y documentación está alojado por Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, EE. UU.",
        },
      ],
    },
    privacy: {
      eyebrow: "Privacidad",
      title: "Política de privacidad",
      lead: "Tu código y los metadatos de tu repositorio se quedan estrictamente en tu máquina. Cero telemetría, cero rastreadores.",
      sections: [
        {
          heading: "CLI de KOG e interfaz local",
          body: "El escaneo y el análisis se ejecutan 100 % en local sobre tu sistema de archivos y tu historial .git: ningún código fuente ni metadato del repositorio sale de tu máquina, sin telemetría ni analíticas, sin llamadas a LLMs y sin escrituras en el repositorio escaneado. La única petición saliente es una comprobación HTTPS opcional contra GitHub Releases (github.com/bstcoc/kog) para detectar una versión nueva de kog; no envía nada sobre tu código y KOG_NO_UPDATE_CHECK=1 la desactiva.",
        },
        {
          heading: "Sitio web y documentación",
          body: "Este sitio solo guarda una clave en el navegador — localStorage[\"kog.locale\"] — para recordar tu idioma preferido. No utiliza cookies publicitarias, ni rastreadores de terceros, ni cuentas de usuario.",
        },
      ],
    },
    security: {
      eyebrow: "Seguridad",
      title: "Seguridad y reporte de vulnerabilidades",
      lead: "Protecciones integradas para analizar repositorios privados de forma local.",
      sections: [
        {
          heading: "Servidor HTTP solo en loopback",
          body: "kog escucha exclusivamente en 127.0.0.1 y nunca expone la interfaz local ni los endpoints /api/* a interfaces externas. Cada petición valida las cabeceras Host y Origin frente a DNS rebinding y CSRF, con un límite de cuerpo de 1 MiB.",
        },
        {
          heading: "Aislamiento de archivos y git",
          body: "KOG canonicaliza la raíz del repositorio, rechaza enlaces simbólicos y recorridos fuera de la raíz, e invoca git con --literal-pathspecs y separación estricta de argumentos. El puente MCP usa un directorio temporal privado (0700).",
        },
        {
          heading: "Reportar una vulnerabilidad",
          body: "No abras un issue público para problemas de seguridad. Usa el reporte privado de vulnerabilidades de GitHub en https://github.com/bstcoc/kog (Security -> Report a vulnerability) con pasos de reproducción e impacto. Recibirás acuse de recibo en 72 horas.",
        },
      ],
    },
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
