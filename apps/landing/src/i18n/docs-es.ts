import type { DocsMessages } from "./docs-types";

export const docsEs: DocsMessages = {
  navLabel: "Documentación",
  onThisPage: "En esta página",
  previous: "Anterior",
  next: "Siguiente",
  copySnippet: "Copiar fragmento",
  groups: {
    start: "Inicio",
    learn: "Conceptos",
    reference: "Referencia",
  },
  titles: {
    "quick-start": "Inicio rápido",
    "review-radar": "Review Radar",
    "codebase-xray": "Codebase X-Ray",
    "risk-signals": "Risk Signals",
    "mcp-server": "Servidor MCP",
    configuration: "Configuración",
  },
  leads: {
    "quick-start": "Instala KOG con un solo comando e inspecciona cualquier repositorio git local en segundos.",
    "review-radar": "Ordena cada archivo del Diff Scope activo por Risk Score para revisar primero los cambios más arriesgados.",
    "codebase-xray": "Explora la salud global del repositorio en 3D Code City o la lista clasificada de Hotspots.",
    "risk-signals": "Cinco señales deterministas independientes del lenguaje sumadas en un Risk Score de 0 a 100 con razones auditables.",
    "mcp-server": "Expone Risk Scores, Hotspots y Review Notes en vivo a tus agentes de código mediante MCP stdio.",
    configuration: "Ajusta la ventana de churn, rutas ignoradas y Sensitive Zones con un archivo .kog.toml opcional.",
  },
  columns: {
    command: "Comando",
    behavior: "Comportamiento",
    defaults: "Por defecto",
    visual: "Canal visual",
    meaning: "Métrica",
    signal: "Risk Signal",
    maxPoints: "Pts máx.",
    thresholds: "Umbrales de puntuación",
    tier: "Risk Tier",
    range: "Risk Score",
    tool: "Herramienta",
    parameters: "Parámetros",
    purpose: "Propósito",
    key: "Clave",
    type: "Tipo",
    defaultVal: "Por defecto",
    description: "Descripción",
  },
  cliDescriptions: [
    "Escanea el directorio actual, escucha en 127.0.0.1 en un puerto asignado por el SO y abre el navegador.",
    "Escanea un repositorio e imprime la URL local loopback sin abrir el navegador.",
    "Vincula la interfaz web integrada a un puerto loopback concreto en 127.0.0.1.",
    "Inicia el servidor MCP JSON-RPC por stdio para agentes de programación IA.",
    "Descarga la última GitHub Release para tu plataforma, verifica su SHA-256 y reemplaza el binario en su sitio.",
  ],
  shortcutDescriptions: [
    "Avanza al siguiente archivo ordenado en Review Radar.",
    "Retrocede al archivo anterior en Review Radar.",
    "Alterna el Review State (revisado / pendiente) del archivo seleccionado.",
  ],
  xrayDescriptions: [
    "Agrupación de directorio (hasta dos segmentos, p. ej. crates/kog-core) mostrada como manzana.",
    "Tamaño del archivo medido en líneas de código no vacías (LOC).",
    "Número de commits que tocaron el archivo en la ventana de churn (90 días por defecto).",
    "Escala de color del Risk Tier (low, medium, high) con resaltado en archivos del diff activo.",
  ],
  mcpToolDescriptions: [
    "Devuelve los archivos cambiados del Diff Scope activo ordenados por Risk Score, Risk Tier, razones exactas, señales y Review State.",
    "Devuelve los principales Hotspots del repositorio ordenados por Risk Score, filtrables por directorio o Risk Signal.",
    "Devuelve el desglose completo de Risk Signals, Risk Score, Risk Tier, Review State, Review Notes y diff unificado de un archivo.",
    "Lista, elimina o borra las Review Notes dejadas en Review Radar, enlazadas en vivo con la UI local.",
  ],
  configDescriptions: [
    "Ventana de historial git en días utilizada para calcular Git Churn.",
    "Prefijos de ruta adicionales relativos al repositorio que se omiten al escanear.",
    "Subcadenas de ruta en minúsculas adicionales marcadas como Sensitive Zones.",
    "Si es true, reemplaza los 16 patrones Sensitive Zone integrados en lugar de añadirlos.",
  ],
  pages: {
    "quick-start": [
      {
        id: "install",
        heading: "Instalación",
        body: "Instala el binario único precompilado para macOS (Apple Silicon, Intel) o Linux (x86_64, arm64), verificado contra el checksums.txt de la release. Por defecto se instala en ~/.local/bin (personalizable con KOG_INSTALL_DIR) y se actualiza con kog update.",
        note: "El escaneo funciona 100 % en local: no se envía código ni metadatos del repositorio, sin LLM y sin escribir archivos en el repositorio escaneado. La única llamada saliente es una comprobación opcional de actualizaciones en GitHub Releases (KOG_NO_UPDATE_CHECK=1 la desactiva).",
      },
      {
        id: "build-from-source",
        heading: "Compilar desde el código fuente",
        body: "¿Prefieres compilar en local? KOG se distribuye como un único binario en Rust con la interfaz web integrada. Solo necesitas Bun y Rust (stable).",
      },
      {
        id: "cli",
        heading: "Comandos y opciones CLI",
        body: "Ejecuta kog en cualquier repositorio git para abrir la interfaz local o usa las opciones para modo sin navegador o puerto fijo.",
      },
    ],
    "review-radar": [
      {
        id: "diff-scope",
        heading: "Diff Scope y orden de riesgo",
        body: "Review Radar elige automáticamente el Diff Scope working (cambios staged y unstaged) si el árbol está sucio, o branch (rama actual frente a la rama por defecto) si está limpio. Puedes cambiarlo en la interfaz.",
        note: "Cada archivo muestra su Risk Score, su Risk Tier y las razones exactas y auditables que lo explican.",
      },
      {
        id: "shortcuts",
        heading: "Flujo con teclado",
        body: "Inspecciona los diffs sin soltar el teclado. Review Radar guarda el Review State en memoria durante tu sesión.",
      },
      {
        id: "review-notes",
        heading: "Review Notes",
        body: "Añade Review Notes a un archivo o línea mientras revisas el diff. Permanecen en memoria local y se enlazan en vivo con tu agente MCP.",
      },
    ],
    "codebase-xray": [
      {
        id: "code-city",
        heading: "3D Code City",
        body: "Codebase X-Ray representa cada archivo del repositorio como una ciudad 3D interactiva (Three.js InstancedMesh) para localizar Hotspots y cambios activos al instante.",
      },
      {
        id: "views",
        heading: "Hotspots y Command Palette",
        body: "Cambia de 3D Code City a la lista clasificada de Hotspots cuando necesites cifras exactas. Filtra por District o pulsa Cmd+K para abrir la Command Palette.",
      },
    ],
    "risk-signals": [
      {
        id: "signals",
        heading: "Cinco señales deterministas",
        body: "KOG calcula cinco Risk Signals independientes del lenguaje sin parseadores AST ni LLM. Los puntos se suman con un tope de 100.",
      },
      {
        id: "tiers",
        heading: "Risk Tiers",
        body: "Cada Risk Score se asigna a un Risk Tier legible para priorizar la revisión.",
      },
      {
        id: "sensitive-defaults",
        heading: "Sensitive Zones integradas",
        body: "Cualquier ruta que contenga uno o más de estos 16 patrones recibe puntos de Sensitive Zone. Amplía o sustituye la lista en .kog.toml.",
      },
    ],
    "mcp-server": [
      {
        id: "setup",
        heading: "Conectar tu agente de código IA",
        body: "Configura KOG como servidor MCP stdio en Claude Code, Cursor, Codex o Antigravity para que tu agente lea los mismos Risk Scores y Review Notes que tú.",
      },
      {
        id: "tools",
        heading: "Referencia de herramientas",
        body: "kog mcp expone cuatro herramientas deterministas sobre JSON-RPC stdio.",
      },
      {
        id: "live-bridge",
        heading: "Puente en vivo con la UI",
        body: "Cuando la interfaz local kog está abierta en el mismo repositorio, registra su puerto loopback en un archivo temporal privado del usuario (permisos 0700). kog mcp enlaza en vivo Review Notes y Review State por 127.0.0.1 sin escribir nada en tu repo.",
      },
    ],
    configuration: [
      {
        id: "file",
        heading: "Archivo .kog.toml opcional",
        body: "Coloca un archivo .kog.toml en la raíz del repositorio para ajustar la ventana de churn, ignorar carpetas generadas o personalizar Sensitive Zones. Todas las claves son opcionales.",
      },
      {
        id: "schema",
        heading: "Esquema y valores por defecto",
        body: "Todos los patrones de ruta se normalizan a minúsculas con barras inclinadas antes de evaluarse.",
      },
    ],
  },
};
