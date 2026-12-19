/**
 * NexaFlow Pro — premium effects runtime (~2 KB, no dependencies).
 * Pairs with src/styles/effects.css. Safe to call init more than once.
 */

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Word split ---------- */
function splitWords(root: HTMLElement) {
	if (root.dataset.splitDone) return;
	root.dataset.splitDone = "true";
	let index = 0;

	const wrap = (text: string) => {
		const frag = document.createDocumentFragment();
		text.split(/(\s+)/).forEach((part) => {
			if (!part) return;
			if (/^\s+$/.test(part)) {
				frag.append(document.createTextNode(part));
				return;
			}
			const span = document.createElement("span");
			span.className = "word";
			span.style.setProperty("--word-index", String(index++));
			span.textContent = part;
			frag.append(span);
		});
		return frag;
	};

	Array.from(root.childNodes).forEach((node) => {
		if (node.nodeType === Node.TEXT_NODE) {
			node.replaceWith(wrap(node.textContent ?? ""));
		} else if (node instanceof HTMLElement) {
			// Keep styled inline elements (e.g. gradient text) as one unit so their background stays continuous.
			node.classList.add("word");
			node.style.setProperty("--word-index", String(index++));
		}
	});
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
	const targets = document.querySelectorAll<HTMLElement>("[data-reveal], [data-split-words]");
	targets.forEach((el) => {
		const step = el.dataset.revealDelay;
		if (step) el.style.setProperty("--reveal-step", step);
		if (el.hasAttribute("data-split-words")) splitWords(el);
	});

	if (reduceMotion() || !("IntersectionObserver" in window)) {
		targets.forEach((el) => el.classList.add("is-visible"));
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			});
		},
		{ rootMargin: "0px 0px -5% 0px", threshold: 0.06 },
	);

	targets.forEach((el) => observer.observe(el));
}

/* ---------- Spotlight groups ---------- */
function initSpotlight() {
	if (!finePointer()) return;

	document.querySelectorAll<HTMLElement>("[data-spotlight-group]").forEach((group) => {
		const cards = Array.from(group.querySelectorAll<HTMLElement>("[data-spotlight]"));
		cards.forEach((card) => {
			if (card.querySelector(":scope > .spot-layer")) return;
			const layer = document.createElement("span");
			layer.className = "spot-layer";
			layer.setAttribute("aria-hidden", "true");
			card.append(layer);
		});

		let frame = 0;
		group.addEventListener("pointermove", (event) => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				cards.forEach((card) => {
					const rect = card.getBoundingClientRect();
					card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
					card.style.setProperty("--my", `${event.clientY - rect.top}px`);
				});
			});
		});
		group.addEventListener("pointerenter", () => group.classList.add("is-lit"));
		group.addEventListener("pointerleave", () => group.classList.remove("is-lit"));
	});
}

/* ---------- Tilt ---------- */
function initTilt() {
	if (!finePointer() || reduceMotion()) return;

	document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
		const max = Number(el.dataset.tilt || 5);
		const area = el.closest<HTMLElement>("[data-tilt-area]") ?? el;
		let frame = 0;

		area.addEventListener("pointermove", (event) => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const rect = el.getBoundingClientRect();
				const x = (event.clientX - rect.left) / rect.width - 0.5;
				const y = (event.clientY - rect.top) / rect.height - 0.5;
				el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
				el.style.setProperty("--rx", `${(-y * max * 0.6).toFixed(2)}deg`);
			});
		});
		area.addEventListener("pointerleave", () => {
			el.style.setProperty("--ry", "0deg");
			el.style.setProperty("--rx", "0deg");
		});
	});
}

/* ---------- Flashlight reveal ---------- */
function initFlashlight() {
	if (!finePointer()) return;

	document.querySelectorAll<HTMLElement>("[data-flashlight]").forEach((area) => {
		const layer = area.querySelector<HTMLElement>(":scope > .hidden-ui");
		if (!layer) return;
		let frame = 0;

		area.addEventListener("pointermove", (event) => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const rect = layer.getBoundingClientRect();
				layer.style.setProperty("--fx", `${event.clientX - rect.left}px`);
				layer.style.setProperty("--fy", `${event.clientY - rect.top}px`);
			});
		});
		area.addEventListener("pointerenter", () => area.classList.add("is-flashlit"));
		area.addEventListener("pointerleave", () => area.classList.remove("is-flashlit"));
	});
}

/* ---------- Count-up numbers ---------- */
function initCounters() {
	const counters = document.querySelectorAll<HTMLElement>("[data-count]");
	if (!counters.length) return;

	const format = (value: number, decimals: number) =>
		value.toLocaleString("en-US", {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals,
		});

	const run = (el: HTMLElement) => {
		const target = Number(el.dataset.count);
		const decimals = Number(el.dataset.decimals || 0);
		const prefix = el.dataset.prefix ?? "";
		const suffix = el.dataset.suffix ?? "";
		const duration = 1600;
		const start = performance.now();

		const tick = (now: number) => {
			const t = Math.min((now - start) / duration, 1);
			const eased = 1 - Math.pow(1 - t, 4);
			el.textContent = `${prefix}${format(target * eased, decimals)}${suffix}`;
			if (t < 1) requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	};

	if (reduceMotion() || !("IntersectionObserver" in window)) return; // keep server-rendered final values

	counters.forEach((el) => {
		el.textContent = `${el.dataset.prefix ?? ""}${format(0, Number(el.dataset.decimals || 0))}${el.dataset.suffix ?? ""}`;
	});

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				run(entry.target as HTMLElement);
				observer.unobserve(entry.target);
			});
		},
		{ threshold: 0.3 },
	);
	counters.forEach((el) => observer.observe(el));
}

export function initEffects() {
	initReveal();
	initSpotlight();
	initTilt();
	initFlashlight();
	initCounters();
}
