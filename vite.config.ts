import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Dev server binds to the Tailscale IP via `pnpm dev --host <ip>`; default stays on localhost.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
