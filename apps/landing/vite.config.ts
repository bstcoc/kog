import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function llmTxtAliasPlugin(): Plugin {
  const rewrite: (req: { url?: string }, res: unknown, next: () => void) => void = (req, _res, next) => {
    const rawUrl = req.url ?? "";
    const queryIndex = rawUrl.indexOf("?");
    const pathname = queryIndex === -1 ? rawUrl : rawUrl.slice(0, queryIndex);
    if (pathname === "/llm.txt") {
      req.url = queryIndex === -1 ? "/llms.txt" : `/llms.txt${rawUrl.slice(queryIndex)}`;
    }
    next();
  };
  return {
    name: "kog-llm-txt-alias",
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), llmTxtAliasPlugin()],
});
