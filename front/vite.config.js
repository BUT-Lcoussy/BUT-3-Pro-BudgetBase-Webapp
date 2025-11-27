import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from '@tailwindcss/vite'

// const mode = process.env.NODE_ENV || "development";
// const env = loadEnv(mode, process.cwd(), "");


const isDev = process.env.APP_ENV === "dev";
console.log(isDev)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      react: path.resolve(__dirname, "node_modules/react"),
      "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
    },
  },
  // build: {
  //   outDir: '../static',
  //   emptyOutDir: true, // also necessary
  // },
  server: {
    proxy: isDev
      ? {
          "/api/v1": {
            target: "http://localhost:8080",
            changeOrigin: true,
          }
          // "/api/v1/upload": {
          //   target: "http://localhost:8080",
          //   changeOrigin: true,
          // },
          // "/api/v1/categorize": {
          //   target: "http://localhost:8080",
          //   changeOrigin: true,
          // },
          // "/api/v1/fetch_analyse": {
          //   target: "http://localhost:8080",
          //   changeOrigin: true,
          // }
        }
      : {},
  },  
});

