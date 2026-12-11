import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// On macOS use Google Chrome if no browser is set; on Windows use default browser
if (process.platform === "darwin" && !process.env.BROWSER) {
  process.env.BROWSER = "Google Chrome";
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    preserveSymlinks: true,
  },
  server: {
    port: 5173,
    // Forward /api requests to the backend server
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
