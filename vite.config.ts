import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";
import mkcert from "vite-plugin-mkcert";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ command, mode }) => {
  const localDemo = mode === "local-demo";
  if (localDemo && command === "build") {
    throw new Error("Local demo mode is development-only. Use npm run dev:local; deploy with npm run build.");
  }

  return {
    // Preserve Vite 5's browser support when upgrading the build tool.
    build: { target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"] },
    server: {
      host: localDemo ? "127.0.0.1" : true,
      ...(localDemo ? {
        port: 5174,
        strictPort: true,
        headers: {
          "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' ws://127.0.0.1:5174 ws://localhost:5174; frame-src 'none'; worker-src 'none'; form-action 'self'; base-uri 'self'",
        },
      } : { hmr: {
        host: "localhost",
      } }),
    },
    plugins: [
      react(),
      {
        name: "firebaseui-local-fonts",
        enforce: "pre",
        transform(css, id) {
          // SignInLayout already uses our local fonts. A failed @import would
          // otherwise reject Vite's CSS preload and prevent sign-in entirely.
          if (id.endsWith("/firebaseui/dist/firebaseui.css")) {
            return css.replace(/@import url\(https:\/\/fonts\.googleapis\.com\/[^)]+\);/g, "");
          }
        },
      },
      {
        name: "preload-firebase",
        apply: "build",
        // Let the browser fetch Auth and Database alongside React. Keep the
        // dynamic import so the local demo never loads or initializes Firebase.
        transformIndexHtml(_, { bundle }) {
          return Object.values(bundle ?? {}).flatMap((chunk) => {
            if (chunk.type !== "chunk" || chunk.isEntry ||
                !chunk.moduleIds.some((id) => /\/src\/(data\/firebaseBackend|firebase)\.ts$/.test(id))) return [];
            return [{ tag: "link", attrs: { rel: "modulepreload", crossorigin: "", href: "/" + chunk.fileName } }];
          });
        },
      },
      ...(localDemo ? [{
        name: "local-demo-html",
        transformIndexHtml(html: string) {
          // Keep local mode isolated if an external font link is added later.
          return html.replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, "");
        },
      }] : [mkcert(), VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,  // Completely disable auto-registration
        selfDestroying: true,   // Unregister any existing service worker
        manifest: {
          name: "HabitGrower",
          short_name: "HabitGrower",
          description: "Grow your habits!",
          theme_color: "#142019",
          background_color: "#142019",
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "pwa-maskable-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "maskable",
            },
            {
              src: "pwa-maskable-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
      })]),
    ],
  };
});
