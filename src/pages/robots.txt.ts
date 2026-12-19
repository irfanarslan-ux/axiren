import type { APIRoute } from "astro";

// Generated so the sitemap URL always matches the configured site URL.
export const GET: APIRoute = ({ site }) => {
	const sitemap = new URL("sitemap-index.xml", site).href;
	return new Response(`User-agent: *\nAllow: /\nDisallow: /signin\n\nSitemap: ${sitemap}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
