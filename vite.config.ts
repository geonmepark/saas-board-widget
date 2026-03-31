import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import svgr from "vite-plugin-svgr";

const FALLBACK_WIDGET_URL = "https://kumho-widget.entwiz.com";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const widgetBaseUrl = env.VITE_WIDGET_BASE_URL || FALLBACK_WIDGET_URL;
  const widgetHostname = widgetBaseUrl
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");

  return {
    plugins: [tsconfigPaths(), react(), svgr()],

    server: {
      allowedHosts: [widgetHostname],
    },
  };
});
