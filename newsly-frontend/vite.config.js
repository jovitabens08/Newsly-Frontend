import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The backend has no CORS headers, so in development we proxy API calls
// through Vite. The browser only talks to localhost:5173.
const BACKEND = "http://localhost:3001";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: BACKEND,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
