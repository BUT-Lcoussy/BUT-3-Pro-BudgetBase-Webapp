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
          "/upload": {
            target: "http://localhost:8080/api/v1/upload",
            changeOrigin: true,
          },
          "/categorize": {
            target: "http://localhost:8080/api/v1/categorize",
            changeOrigin: true,
          },
          "/dates": {
            target: "http://localhost:8080/api/v1/dates",
            changeOrigin: true,
          }
        }
      : {
          "/upload": {
            target: "/api/v1/upload",
            changeOrigin: true,
          },
          "/categorize": {
            target: "/api/v1/categorize",
            changeOrigin: true,
          },
          "/dates": {
            target: "/api/v1/dates",
            changeOrigin: true,
          }
        },
  },  
});

