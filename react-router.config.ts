import type { Config } from "@react-router/dev/config";

export default {
  // SPA mode: only the root route is pre-rendered at build time into build/client/index.html
  ssr: false,
  appDirectory: "app",
  // basename: "/admin/",   // set this (and Vite's `base`) if served from a sub-path
} satisfies Config;
