import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const apiProxy = {
  "/api": {
    target: "http://127.0.0.1:4100",
    changeOrigin: true,
  },
  "/uploads": {
    target: "http://127.0.0.1:4100",
    changeOrigin: true,
  },
} as const;

/**
 * Vite SPA preview can return index.html for /assets/* when Accept prefers
 * text/html — browsers then fail module load and show a white page.
 */
function forceAssetAccept(): Plugin {
  const fix = (req: { url?: string; headers: Record<string, unknown> }) => {
    const url = req.url || "";
    if (
      url.startsWith("/assets/") ||
      url.endsWith(".js") ||
      url.endsWith(".css") ||
      url.endsWith(".map") ||
      url.endsWith(".svg") ||
      url.endsWith(".png") ||
      url.endsWith(".woff2")
    ) {
      req.headers.accept = "*/*";
    }
  };

  return {
    name: "force-asset-accept",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        fix(req as { url?: string; headers: Record<string, unknown> });
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        fix(req as { url?: string; headers: Record<string, unknown> });
        next();
      });
    },
    transformIndexHtml(html) {
      // Same-origin modules don't need CORS mode; avoids edge-case blocks.
      return html.replace(/\s+crossorigin(="[^"]*")?/g, "");
    },
  };
}

export default defineConfig({
  plugins: [react(), forceAssetAccept()],
  server: {
    port: 5174,
    strictPort: true,
    host: true,
    allowedHosts: true,
    proxy: { ...apiProxy },
  },
  preview: {
    port: 5174,
    strictPort: true,
    host: true,
    allowedHosts: true,
    proxy: { ...apiProxy },
  },
});
