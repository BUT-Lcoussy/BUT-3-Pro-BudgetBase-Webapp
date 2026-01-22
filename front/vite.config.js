import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from '@tailwindcss/vite';

const isDev = process.env.APP_ENV === "dev";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
    },
  },
  server: {
    proxy: isDev 
      ? {
        "/api/v1": {
          target: "http://localhost:8080",
          changeOrigin: true,
        },
      } : {},
  },
});


