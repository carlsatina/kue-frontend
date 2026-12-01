import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  plugins: [vue()],
  define: {
    // Release tag for error reports, so GlitchTip groups issues by version.
    __APP_VERSION__: JSON.stringify(pkg.version)
  },
  server: {
    port: 5173
  }
});
