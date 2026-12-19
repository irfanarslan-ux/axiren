/**
 * One place for every link/credit that changes between deployments.
 * Edit these values instead of hunting through components.
 */
export const site = {
	name: "NexaFlow",
	/** Live URL of this upgraded version. Follows `site` in astro.config.mjs / the SITE_URL variable. */
	afterUrl: import.meta.env.SITE.replace(/\/$/, ""),
	/** Live URL of the original version, kept online for the before/after comparison. */
	beforeUrl: "https://nexaflow-saas.vercel.app",
	/** Source code of this version. */
	repoUrl: "https://github.com/irfanarslan-ux/nexaflow-pro",
	/** Portfolio credit shown in the footer and on the case study. */
	author: {
		name: "AR Visuals",
		hireUrl: "https://www.fiverr.com/ar_visuals_",
		hireLabel: "Hire me on Fiverr",
	},
	contactEmail: "hello@example.com",
	/**
	 * Web3Forms access key (free at https://web3forms.com — enter your email and they send it).
	 * Leave empty to run the contact form in demo mode: it validates and shows success
	 * but sends nothing. The key is safe to keep in front-end code.
	 */
	web3formsKey: "",
} as const;
