// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// Live address. Override with a SITE_URL environment variable (e.g. on Cloudflare) once it is live (used for canonical + social preview URLs).
const SITE_URL = process.env.SITE_URL ?? "https://nexaflow-pro.irfanarslanbeautify.workers.dev";

export default defineConfig({
	site: SITE_URL,
	integrations: [
		react(),
		// signin and 404 are noindex, so they stay out of the sitemap
		sitemap({ filter: (page) => !/\/(signin|404)\/?$/.test(new URL(page).pathname) }),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
