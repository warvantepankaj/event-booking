import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],

    resolve: {
      alias: {
        "@": fileURLToPath(
          new URL("./src", import.meta.url)
        ),
      },
    },

    devtools: {
      apply: "serve",
    },

    server: {
      proxy: {
        "/api": {
          target:
            env.VITE_API_PROXY_TARGET ??
            "http://localhost:5000",

          changeOrigin: true,
        },
      },
    },
  };
});