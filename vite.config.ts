import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    // Vite 8 resolves the "~/*" alias from tsconfig.json natively (no extra plugin needed)
    tsconfigPaths: true,
  },
  build: {
    // Source maps are generated for error reporting (Lesson 11) but not referenced publicly
    sourcemap: "hidden",
  },
  server: { port: 3000 },
});
