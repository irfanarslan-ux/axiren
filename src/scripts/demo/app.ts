/**
 * Interactive Axiren demo controller (vanilla TS, no framework).
 * The server renders the first frame with the same templates; this file takes
 * over on load and re-renders regions after every action.
 */
import { ME, TODAY, people, type Status, type Task } from "./data";
import {
	answer,
	createState,
	draftUpdate,
	paletteItems,
	project,
	renderAI,
	renderMain,
	renderOverlay,
	renderSide,
	type State,
	type Tab,
	type View,
} from "./views";

type Region = "side" | "main" | "ai" | "overlay";

export function mountDemo(root: HTMLElement) {
	if (root.dataset.mounted) return;
	root.dataset.mounted = "true";

	const s: State = createState();
	const region = (name: string) => root.querySelector<HTMLElement>(`[data-region="${name}"]`)!;
	const el = {
		side: region("side"),
		main: region("main"),
		ai: region("ai"),
		overlay: region("overlay"),
		toasts: region("toasts"),
	};
	const prevStatus = new Map<string, Status>();
	let focusKey: string | null = null;
	let returnKey: string | null = null;
	let typingTimer = 0;

	/* ---------------------------------------------------------------- render */

	function render(parts: Region[] = ["side", "main", "ai", "overlay"]) {
		const active = document.activeElement as HTMLElement | null;
		const activeKey = active && root.contains(active) ? active.dataset.key : undefined;
		const caret =
			active instanceof HTMLInputElement ? [active.selectionStart ?? 0, active.selectionEnd ?? 0] : null;

		const scrolls = new Map<string, number>();
		root.querySelectorAll<HTMLElement>("[data-scroll]").forEach((n) => scrolls.set(n.dataset.scroll!, n.scrollTop));

		if (parts.includes("side")) el.side.innerHTML = renderSide(s);
		if (parts.includes("main")) el.main.innerHTML = renderMain(s);
		if (parts.includes("ai")) el.ai.innerHTML = renderAI(s);
		if (parts.includes("overlay")) el.overlay.innerHTML = renderOverlay(s);

		root.dataset.view = s.view;
		root.classList.toggle("is-ai-open", s.aiSheet);
		root.classList.toggle("has-overlay", Boolean(s.openTaskId || s.palette.open));

		root.querySelectorAll<HTMLElement>("[data-scroll]").forEach((n) => {
			const y = scrolls.get(n.dataset.scroll!);
			if (y) n.scrollTop = y;
		});

		const key = focusKey ?? activeKey;
		focusKey = null;
		if (key) {
			const target = root.querySelector<HTMLElement>(`[data-key="${key}"]`);
			if (target) {
				target.focus({ preventScroll: true });
				if (caret && target instanceof HTMLInputElement) target.setSelectionRange(caret[0], caret[1]);
			}
		}
	}

	/* ---------------------------------------------------------------- helpers */

	const first = (id: string) => people[id]?.name.split(" ")[0] ?? "Axiren";
	const task = (id?: string) => s.tasks.find((t) => t.id === id);

	function toast(title: string, sub = "", tone: "ok" | "auto" | "ai" = "ok") {
		const node = document.createElement("div");
		node.className = `nf-toast nf-toast-${tone}`;
		node.setAttribute("role", "status");
		node.innerHTML = `<strong></strong><small></small>`;
		node.querySelector("strong")!.textContent = title;
		node.querySelector("small")!.textContent = sub;
		el.toasts.append(node);
		while (el.toasts.children.length > 3) el.toasts.firstElementChild?.remove();
		window.setTimeout(() => {
			node.classList.add("is-leaving");
			window.setTimeout(() => node.remove(), 300);
		}, 3200);
	}

	function log(who: string, text: string) {
		s.activity.unshift({ who, text, time: "now" });
		s.activity = s.activity.slice(0, 8);
	}

	function copy(text: string) {
		try {
			void navigator.clipboard?.writeText(text);
		} catch {
			/* clipboard not available — the toast still confirms the demo action */
		}
	}

	function runReviewHandoff(t: Task) {
		const rule = s.automations.find((a) => a.id === "au1");
		if (!rule?.on) return;
		rule.runs += 1;
		const lead = project(s, t.project).lead;
		toast("Automation ran: Review handoff", `“${t.title}” → notified ${first(lead)}`, "auto");
		s.inbox.unshift({
			id: `i${Date.now()}`,
			kind: "automation",
			who: "AX",
			text: `Automation moved “${t.title}” to Review and pinged ${first(lead)}`,
			taskId: t.id,
			time: "now",
			read: false,
		});
		log("AX", `ran Review handoff for “${t.title}”`);
	}

	function setStatus(id: string, status: Status) {
		const t = task(id);
		if (!t || t.status === status) return;
		const before = t.status;
		if (status === "done") prevStatus.set(t.id, before);
		t.status = status;
		if (status === "done") {
			t.blocked = false;
			toast("Task completed", t.title);
			log(ME, `completed “${t.title}”`);
		} else {
			log(ME, `moved “${t.title}” to ${({ todo: "To do", doing: "In progress", review: "Review", done: "Done" } as const)[status]}`);
		}
		if (status === "review" && before !== "review") runReviewHandoff(t);
	}

	function openProject(id: string) {
		s.view = "project";
		s.projectId = id;
		s.tab = "board";
		s.openDocId = null;
		s.addingTo = null;
	}

	function stopTyping() {
		window.clearInterval(typingTimer);
		typingTimer = 0;
	}

	function startDraft() {
		stopTyping();
		s.ai.mode = "draft";
		s.ai.draft = draftUpdate(s);
		s.ai.shown = 0;
		render(["ai"]);
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reduce) {
			s.ai.shown = s.ai.draft.length;
			render(["ai"]);
			return;
		}
		typingTimer = window.setInterval(() => {
			s.ai.shown = Math.min(s.ai.draft.length, s.ai.shown + 4);
			render(["ai"]);
			if (s.ai.shown >= s.ai.draft.length) {
				stopTyping();
				render(["ai"]);
			}
		}, 22);
	}

	function ask(q: string) {
		const question = q.trim();
		if (!question) return;
		stopTyping();
		s.ai.mode = "chat";
		s.ai.chat.push({ role: "user", text: question });
		render(["ai"]);
		scrollChat();
		window.setTimeout(() => {
			s.ai.chat.push({ role: "ai", text: answer(s, question) });
			s.ai.chat = s.ai.chat.slice(-8);
			render(["ai"]);
			scrollChat();
		}, 450);
	}

	function scrollChat() {
		const chat = root.querySelector<HTMLElement>(".nf-chat");
		if (chat) chat.scrollTop = chat.scrollHeight;
	}

	function closeOverlays() {
		if (s.palette.open) {
			s.palette.open = false;
			focusKey = "search";
			return true;
		}
		if (s.openTaskId) {
			s.openTaskId = null;
			focusKey = returnKey;
			return true;
		}
		if (s.aiSheet) {
			s.aiSheet = false;
			return true;
		}
		return false;
	}

	/* ---------------------------------------------------------------- actions */

	function act(action: string, d: DOMStringMap, from?: HTMLElement) {
		const fromPalette = d.fromPalette === "1";
		if (fromPalette) s.palette.open = false;

		switch (action) {
			case "view":
				s.view = (d.view as View) ?? "home";
				s.openTaskId = null;
				s.openDocId = null;
				s.addingTo = null;
				if (s.ai.mode === "draft") s.ai.mode = "summary";
				break;
			case "project":
				openProject(d.id!);
				if (s.ai.mode === "draft") s.ai.mode = "summary";
				s.openTaskId = null;
				break;
			case "tab":
				s.tab = d.tab as Tab;
				s.openDocId = null;
				s.addingTo = null;
				break;
			case "open-task": {
				const t = task(d.id);
				if (!t) return;
				returnKey = from?.dataset.key ?? null;
				if (fromPalette || s.view !== "project" || s.projectId !== t.project) {
					if (fromPalette) openProject(t.project);
				}
				s.openTaskId = t.id;
				s.palette.open = false;
				focusKey = "drawer-close";
				break;
			}
			case "close-drawer":
				s.openTaskId = null;
				focusKey = returnKey;
				break;
			case "set-status":
				setStatus(d.id!, d.status as Status);
				break;
			case "toggle-done": {
				const t = task(d.id);
				if (!t) return;
				if (t.status === "done") {
					t.status = prevStatus.get(t.id) ?? "todo";
					log(ME, `reopened “${t.title}”`);
				} else setStatus(t.id, "done");
				break;
			}
			case "check-item": {
				const t = task(d.id);
				const item = t?.checklist[Number(d.index)];
				if (!item) return;
				item.done = !item.done;
				break;
			}
			case "ai-breakdown": {
				const t = task(d.id);
				if (!t) return;
				const steps = [
					`Agree on scope with ${first(project(s, t.project).lead)}`,
					"Draft a first version",
					"Get feedback and finalise",
				].filter((text) => !t.checklist.some((c) => c.text === text));
				if (!steps.length) {
					toast("Axiren AI", "This task is already broken down.", "ai");
					return;
				}
				t.checklist.push(...steps.map((text) => ({ text, done: false })));
				toast("Axiren AI added steps", `${steps.length} steps added to “${t.title}”`, "ai");
				break;
			}
			case "add":
				s.addingTo = d.status as Status;
				focusKey = "add-input";
				break;
			case "add-cancel":
				s.addingTo = null;
				focusKey = "add-todo";
				break;
			case "share":
				copy(window.location.href);
				toast("Invite link copied", "Anyone with the link can view this board (demo).");
				return;
			case "ai-draft":
				startDraft();
				return;
			case "ai-copy":
				copy(s.ai.draft);
				toast("Status update copied", "Paste it into Slack, email or a doc.", "ai");
				return;
			case "ai-summary":
				stopTyping();
				s.ai.mode = "summary";
				break;
			case "ai-chat":
				stopTyping();
				s.ai.mode = "chat";
				if (window.matchMedia("(max-width: 1180px)").matches) s.aiSheet = true;
				focusKey = "ask-input";
				break;
			case "ai-ask":
				ask(d.q ?? "");
				return;
			case "ai-sheet":
				s.aiSheet = true;
				break;
			case "ai-sheet-close":
				s.aiSheet = false;
				break;
			case "auto-toggle": {
				const a = s.automations.find((x) => x.id === d.id);
				if (!a) return;
				a.on = !a.on;
				toast(a.on ? "Automation on" : "Automation paused", a.name, "auto");
				break;
			}
			case "auto-run": {
				const a = s.automations.find((x) => x.id === d.id);
				if (!a || !a.on) return;
				a.runs += 1;
				toast(`Automation ran: ${a.name}`, a.then, "auto");
				log("AX", `ran ${a.name}`);
				break;
			}
			case "open-doc":
				s.openDocId = d.id ?? null;
				focusKey = "doc-back";
				break;
			case "doc-back":
				focusKey = `doc-${s.openDocId}`;
				s.openDocId = null;
				break;
			case "open-inbox": {
				const item = s.inbox.find((i) => i.id === d.id);
				if (!item) return;
				item.read = true;
				const t = task(item.taskId);
				if (t) {
					openProject(t.project);
					s.openTaskId = t.id;
					returnKey = null;
					focusKey = "drawer-close";
				}
				break;
			}
			case "inbox-filter":
				s.inboxFilter = d.filter === "unread" ? "unread" : "all";
				break;
			case "inbox-read-all":
				s.inbox.forEach((i) => (i.read = true));
				toast("Inbox cleared", "All notifications marked as read.");
				break;
			case "palette":
				s.palette = { open: true, query: "", index: 0 };
				focusKey = "palette-input";
				break;
			case "palette-close":
				s.palette.open = false;
				focusKey = "search";
				break;
			default:
				return;
		}
		render();
	}

	/* ---------------------------------------------------------------- events */

	root.addEventListener("click", (event) => {
		const target = (event.target as HTMLElement).closest<HTMLElement>("[data-act]");
		if (!target || !root.contains(target) || (target as HTMLButtonElement).disabled) return;
		act(target.dataset.act!, target.dataset, target);
	});

	root.addEventListener("submit", (event) => {
		const form = (event.target as HTMLElement).closest<HTMLFormElement>("[data-form]");
		if (!form) return;
		event.preventDefault();
		const input = form.querySelector<HTMLInputElement>("input");
		const value = (input?.value ?? "").trim().slice(0, 140);

		if (form.dataset.form === "add") {
			const status = form.dataset.status as Status;
			if (!value) {
				s.addingTo = null;
				render();
				return;
			}
			const t: Task = {
				id: `n${Date.now()}`,
				project: s.projectId,
				title: value,
				status,
				tag: "New",
				tone: "violet",
				assignees: [ME],
				dueDay: TODAY + 7,
				startDay: TODAY,
				days: 5,
				description: "Added in the live demo. Try dragging it to another column.",
				checklist: [],
				comments: [],
			};
			s.tasks.push(t);
			s.addingTo = null;
			focusKey = `card-${t.id}`;
			toast("Task added", value);
			log(ME, `added “${value}”`);
			if (status === "review") runReviewHandoff(t);
			render();
		} else if (form.dataset.form === "ask") {
			if (input) input.value = "";
			focusKey = "ask-input";
			ask(value);
		} else if (form.dataset.form === "comment") {
			const t = task(form.dataset.id);
			if (!t || !value) return;
			t.comments.push({ who: ME, text: value, time: "now" });
			log(ME, `commented on “${t.title}”`);
			focusKey = "comment-input";
			render();
		}
	});

	root.addEventListener("input", (event) => {
		const input = event.target as HTMLElement;
		if (!input.matches("[data-palette-input]")) return;
		s.palette.query = (input as HTMLInputElement).value;
		s.palette.index = 0;
		render(["overlay"]);
	});

	root.addEventListener("keydown", (event) => {
		const target = event.target as HTMLElement;
		if (target.matches("[data-palette-input]")) {
			const items = paletteItems(s);
			if (event.key === "ArrowDown" || event.key === "ArrowUp") {
				event.preventDefault();
				const step = event.key === "ArrowDown" ? 1 : -1;
				s.palette.index = (s.palette.index + step + items.length) % Math.max(items.length, 1);
				render(["overlay"]);
				return;
			}
			if (event.key === "Enter") {
				event.preventDefault();
				const it = items[s.palette.index];
				if (it) act(it.act, { id: it.id, view: it.view, fromPalette: "1" });
				return;
			}
		}
		if (event.key === "Escape" && closeOverlays()) {
			event.preventDefault();
			event.stopPropagation();
			render();
		}
	});

	// ⌘K / Ctrl+K opens search while the demo is on screen
	window.addEventListener("keydown", (event) => {
		if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
		const r = root.getBoundingClientRect();
		if (r.bottom < 0 || r.top > window.innerHeight) return;
		event.preventDefault();
		act("palette", {});
	});

	/* ---------------------------------------------------------------- drag and drop */

	let dragId: string | null = null;

	root.addEventListener("dragstart", (event) => {
		const card = (event.target as HTMLElement).closest<HTMLElement>(".nf-card");
		if (!card) return;
		dragId = card.dataset.id ?? null;
		event.dataTransfer?.setData("text/plain", dragId ?? "");
		if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
		window.requestAnimationFrame(() => card.classList.add("is-dragging"));
	});

	root.addEventListener("dragend", () => {
		dragId = null;
		root.querySelectorAll(".is-dragging, .is-over").forEach((n) => n.classList.remove("is-dragging", "is-over"));
	});

	root.addEventListener("dragover", (event) => {
		const col = (event.target as HTMLElement).closest<HTMLElement>("[data-drop]");
		if (!col || !dragId) return;
		event.preventDefault();
		if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
		root.querySelectorAll(".is-over").forEach((n) => n !== col && n.classList.remove("is-over"));
		col.classList.add("is-over");
	});

	root.addEventListener("drop", (event) => {
		const col = (event.target as HTMLElement).closest<HTMLElement>("[data-drop]");
		if (!col || !dragId) return;
		event.preventDefault();
		const id = dragId;
		dragId = null;
		setStatus(id, col.dataset.drop as Status);
		focusKey = `card-${id}`;
		render();
	});

	root.classList.add("is-live");
}
