import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function llmTxtAliasPlugin(): Plugin {
  const rewrite: (req: { url?: string }, res: unknown, next: () => void) => void = (req, _res, next) => {
    if (req.url === "/llm.txt") {
      req.url = "/llms.txt";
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
