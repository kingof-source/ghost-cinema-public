import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: projectRoot,
  plugins: [react()],
  base: "./",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    watch: {
      ignored: [
        "**/node_modules/**",
        "**/.git/**",
        "C:/Users/Ghost/AppData/**",
        "C:/Users/Ghost/NTUSER.DAT",
        "C:/Users/Ghost/ntuser.dat*"
      ]
    }
  }
});
