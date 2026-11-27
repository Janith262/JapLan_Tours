import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// On Vercel, files in api/ run as serverless functions. This runs the same
// function on the local dev server, so `npm run dev` can show Google reviews
// too (put the GOOGLE_* keys in .env.local to try it with real data).
const localApi = (mode: string): Plugin => ({
  name: "local-api",
  configureServer(server) {
    Object.assign(process.env, loadEnv(mode, process.cwd(), "GOOGLE_"));
    server.middlewares.use("/api/google-reviews", async (_req, res) => {
      try {
        const mod = await server.ssrLoadModule("/api/google-reviews.ts");
        const response: Response = await mod.GET();
        res.statusCode = response.status;
        response.headers.forEach((value, key) => res.setHeader(key, value));
        res.end(await response.text());
      } catch (err) {
        res.statusCode = 500;
        res.end(String(err));
      }
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), localApi(mode)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
