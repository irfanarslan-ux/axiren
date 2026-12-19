/**
 * HTML templates for the interactive demo. Pure functions of state, used both
 * at build time (first paint, no JS needed) and in the browser on every update.
 */
import {
	ME,
	TODAY,
	people,
	projects,
	seedActivity,
	seedAutomations,
	seedDocs,
	seedInbox,
	seedTasks,
	type Activity,
	type Automation,
	type Doc,
	type InboxItem,
	type Status,
	type Task,
} from "./data";

export type View = "home" | "tasks" | "inbox" | "automations" | "roadmap" | "project";
export type Tab = "board" | "timeline" | "docs" | "automations";

export interface ChatMsg {
	role: "user" | "ai";
	text: string;
}

export interface State {
	view: View;
	projectId: string;
	tab: Tab;
	tasks: Task[];
	inbox: InboxItem[];
	automations: Automation[];
	docs: Doc[];
	activity: Activity[];
	openTaskId: string | null;
	openDocId: string | null;
	addingTo: Status | null;
	inboxFilter: "all" | "unread";
	ai: { mode: "summary" | "draft" | "chat"; draft: string; shown: number; chat: ChatMsg[] };
	aiSheet: boolean;
	palette: { open: boolean; query: string; index: number };
}

export const createState = (): State => ({
	view: "project",
	projectId: "onb",
	tab: "board",
	tasks: seedTasks(),
	inbox: seedInbox(),
	automations: seedAutomations(),
	docs: seedDocs(),
	activity: seedActivity(),
	openTaskId: null,
	openDocId: null,
	addingTo: null,
	inboxFilter: "all",
	ai: { mode: "summary", draft: "", shown: 0, chat: [] },
	aiSheet: false,
	palette: { open: false, query: "", index: 0 },
});

/* ------------------------------------------------------------------ helpers */

export const esc = (value: unknown) =>
	String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");

export const STATUS_LABEL: Record<Status, string> = {
	todo: "To do",
	doing: "In progress",
	review: "Review",
	done: "Done",
};

const day = (d: number) => `Mar ${d}`;
const dueLabel = (d: number) => (d === TODAY ? "Today" : d === TODAY + 1 ? "Tomorrow" : day(d));

export const project = (s: State, id = s.projectId) => projects.find((p) => p.id === id) ?? projects[0];
export const projectTasks = (s: State, id = s.projectId) => s.tasks.filter((t) => t.project === id);
export const myOpenTasks = (s: State) => s.tasks.filter((t) => t.assignees.includes(ME) && t.status !== "done");
export const unreadCount = (s: State) => s.inbox.filter((i) => !i.read).length;
export const isOverdue = (t: Task) => t.status !== "done" && t.dueDay < TODAY;
export const risksFor = (s: State, id?: string) =>
	s.tasks.filter((t) => (id ? t.project === id : true) && t.status !== "done" && (t.blocked || isOverdue(t)));
export const progressOf = (s: State, id: string) => {
	const all = projectTasks(s, id);
	return all.length ? Math.round((all.filter((t) => t.status === "done").length / all.length) * 100) : 0;
};

const avatar = (id: string, size = "") => {
	const p = people[id];
	if (!p) return `<i class="nf-av nf-av-bot ${size}" title="Axiren AI">✦</i>`;
	return `<i class="nf-av ${size}" style="background:${p.color}" title="${esc(p.name)}">${esc(id)}</i>`;
};
const faces = (ids: string[], size = "") => `<span class="nf-faces">${ids.map((id) => avatar(id, size)).join("")}</span>`;

const icon = (name: string) => {
	const paths: Record<string, string> = {
		home: '<path d="M3.5 9 10 3.5 16.5 9v7a1 1 0 0 1-1 1h-3v-5h-5v5h-3a1 1 0 0 1-1-1V9Z"/>',
		tasks: '<circle cx="10" cy="10" r="6.5"/><path d="m7.2 10.2 1.9 1.9 3.8-4"/>',
		inbox: '<path d="M3.5 11.5 5.5 4h9l2 7.5v4a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-4Z"/><path d="M3.5 11.5h4l1 2h3l1-2h4"/>',
		bolt: '<path d="m11 2.5-6 9h4.5l-1 6 6-9H10l1-6Z"/>',
		map: '<path d="M3.5 5.5 8 3.5l4 2 4.5-2v11L12 16.5l-4-2-4.5 2v-11Z"/><path d="M8 3.5v11M12 5.5v11"/>',
		search: '<circle cx="8.75" cy="8.75" r="4.75"/><path d="m12.25 12.25 3.5 3.5"/>',
		plus: '<path d="M10 4.5v11M4.5 10h11"/>',
		close: '<path d="m5.5 5.5 9 9M14.5 5.5l-9 9"/>',
		back: '<path d="M12 4.5 6.5 10l5.5 5.5"/>',
		doc: '<path d="M5.5 2.5h6l3 3v12h-9v-15Z"/><path d="M11.5 2.5v3h3M8 10h4.5M8 13h4.5"/>',
		spark: '<path d="m10 2.5 1.6 4.9 4.9 1.6-4.9 1.6L10 15.5l-1.6-4.9-4.9-1.6 4.9-1.6L10 2.5Z"/>',
		clock: '<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2.5 1.5"/>',
		comment: '<path d="M4 4.5h12v8.5H9.5L6 16v-3H4V4.5Z"/>',
		checkbox: '<rect x="4" y="4" width="12" height="12" rx="2.5"/><path d="m7.5 10 2 2 3.5-4"/>',
		at: '<circle cx="10" cy="10" r="2.6"/><path d="M12.6 10v1.2a2 2 0 0 0 4 0V10a6.6 6.6 0 1 0-2.6 5.2"/>',
	};
	return `<svg class="nf-ico" viewBox="0 0 20 20" aria-hidden="true">${paths[name] ?? ""}</svg>`;
};

/* ------------------------------------------------------------------ sidebar */

export function renderSide(s: State) {
	const nav: { view: View; label: string; ic: string; badge?: number }[] = [
		{ view: "home", label: "Home", ic: "home" },
		{ view: "tasks", label: "My tasks", ic: "tasks", badge: myOpenTasks(s).length },
		{ view: "inbox", label: "Inbox", ic: "inbox", badge: unreadCount(s) },
		{ view: "automations", label: "Automations", ic: "bolt" },
		{ view: "roadmap", label: "Roadmap", ic: "map" },
	];
	return `
	<div class="nf-ws">
		<span class="nf-ws-logo">N</span>
		<span class="nf-ws-name">Northstar Labs</span>
	</div>
	<button type="button" class="nf-search" data-act="palette" data-key="search">
		${icon("search")}<span>Search</span><kbd>⌘K</kbd>
	</button>
	<nav class="nf-nav" aria-label="Demo navigation">
		${nav
			.map(
				(n) => `<button type="button" class="nf-nav-item${s.view === n.view ? " is-active" : ""}" data-act="view" data-view="${n.view}" data-key="nav-${n.view}"${s.view === n.view ? ' aria-current="page"' : ""}>
				${icon(n.ic)}<span>${n.label}</span>${n.badge ? `<em>${n.badge}</em>` : ""}
			</button>`,
			)
			.join("")}
	</nav>
	<p class="nf-side-label">Projects</p>
	<nav class="nf-nav" aria-label="Projects">
		${projects
			.map((p) => {
				const active = s.view === "project" && s.projectId === p.id;
				return `<button type="button" class="nf-nav-item${active ? " is-active" : ""}" data-act="project" data-id="${p.id}" data-key="proj-${p.id}"${active ? ' aria-current="page"' : ""}>
					<span class="nf-dot" style="background:${p.color}"></span><span>${esc(p.name)}</span>
				</button>`;
			})
			.join("")}
	</nav>
	<button type="button" class="nf-ask" data-act="ai-chat" data-key="ask">${icon("spark")}<span>Ask Axiren anything…</span></button>`;
}

/* ------------------------------------------------------------------ main views */

const viewHead = (title: string, sub: string, extra = "") => `
	<header class="nf-head">
		<div><p class="nf-crumb">${esc(sub)}</p><h2 class="nf-title">${esc(title)}</h2></div>
		<div class="nf-head-right">${extra}<button type="button" class="nf-ai-toggle" data-act="ai-sheet" aria-label="Open Axiren AI">${icon("spark")}</button></div>
	</header>`;

const mobileNav = (s: State) => `
	<nav class="nf-mnav" aria-label="Demo views">
		${(
			[
				["home", "Home"],
				["tasks", "My tasks"],
				["inbox", `Inbox${unreadCount(s) ? ` · ${unreadCount(s)}` : ""}`],
				["project", "Board"],
				["automations", "Automations"],
				["roadmap", "Roadmap"],
			] as [View, string][]
		)
			.map(
				([v, label]) =>
					`<button type="button" class="${s.view === v ? "is-active" : ""}" data-act="view" data-view="${v}">${label}</button>`,
			)
			.join("")}
	</nav>`;

function taskCard(t: Task) {
	const done = t.checklist.filter((c) => c.done).length;
	const pct = t.checklist.length ? Math.round((done / t.checklist.length) * 100) : null;
	const flags = [
		t.blocked ? `<span class="nf-flag nf-flag-red">Blocked</span>` : "",
		isOverdue(t) && !t.blocked ? `<span class="nf-flag nf-flag-amber">Overdue</span>` : "",
	].join("");
	return `<button type="button" class="nf-card" draggable="true" data-act="open-task" data-id="${t.id}" data-key="card-${t.id}">
		<span class="nf-card-top"><span class="nf-tag nf-tone-${t.tone}">${esc(t.tag)}</span>${flags}</span>
		<span class="nf-card-title">${esc(t.title)}</span>
		${pct !== null && t.status !== "todo" ? `<span class="nf-progress"><i style="width:${pct}%"></i></span>` : ""}
		<span class="nf-card-foot">${faces(t.assignees, "sm")}${t.comments.length ? `<span class="nf-meta">${icon("comment")}${t.comments.length}</span>` : ""}${t.checklist.length ? `<span class="nf-meta">${icon("checkbox")}${done}/${t.checklist.length}</span>` : ""}<span class="nf-due${isOverdue(t) ? " is-late" : ""}">${dueLabel(t.dueDay)}</span></span>
	</button>`;
}

function renderBoard(s: State) {
	const cols: Status[] = ["todo", "doing", "review"];
	const tasks = projectTasks(s);
	const doneCount = tasks.filter((t) => t.status === "done").length;
	return `<div class="nf-board">
		${cols
			.map((st) => {
				const list = tasks.filter((t) => t.status === st);
				return `<div class="nf-col" data-drop="${st}">
				<div class="nf-col-head"><span>${STATUS_LABEL[st]} <em>${list.length}</em></span>
					<button type="button" class="nf-icon-btn" data-act="add" data-status="${st}" data-key="add-${st}" aria-label="Add task to ${STATUS_LABEL[st]}">${icon("plus")}</button></div>
				${
					s.addingTo === st
						? `<form class="nf-add" data-form="add" data-status="${st}">
						<input name="title" type="text" placeholder="Task name, then Enter" aria-label="New task name" autocomplete="off" maxlength="80" data-key="add-input" />
						<div><button type="submit" class="nf-btn-white sm">Add</button><button type="button" class="nf-btn-ghost sm" data-act="add-cancel">Cancel</button></div>
					</form>`
						: ""
				}
				${list.map((t) => taskCard(t)).join("")}
				${list.length === 0 && s.addingTo !== st ? `<p class="nf-empty-col">Drop a card here</p>` : ""}
			</div>`;
			})
			.join("")}
	</div>
	<p class="nf-done-note">✓ ${doneCount} done · drag cards between columns</p>`;
}

function renderTimeline(s: State) {
	const tasks = projectTasks(s).sort((a, b) => a.startDay - b.startDay);
	const span = 28; // Mar 2 – Mar 29
	const pos = (d: number) => ((d - 2) / span) * 100;
	return `<div class="nf-timeline">
		<div class="nf-tl-weeks"><span>Mar 2</span><span>Mar 9</span><span>Mar 16</span><span>Mar 23</span></div>
		<div class="nf-tl-rows">
			<span class="nf-tl-today" style="left:${pos(TODAY)}%"><em>Today</em></span>
			${tasks
				.map(
					(t) => `<div class="nf-tl-row">
				<button type="button" class="nf-tl-bar nf-tone-${t.tone}${t.status === "done" ? " is-done" : ""}" style="left:${pos(t.startDay)}%;width:${(t.days / span) * 100}%" data-act="open-task" data-id="${t.id}" data-key="tl-${t.id}">
					<span>${esc(t.title)}</span>${faces(t.assignees.slice(0, 1), "xs")}
				</button>
			</div>`,
				)
				.join("")}
		</div>
	</div>`;
}

function renderDocs(s: State) {
	const doc = s.openDocId ? s.docs.find((d) => d.id === s.openDocId) : null;
	if (doc) {
		return `<article class="nf-doc">
			<button type="button" class="nf-back" data-act="doc-back" data-key="doc-back">${icon("back")} All docs</button>
			<h3>${esc(doc.title)}</h3>
			<p class="nf-doc-meta">${avatar(doc.by, "xs")} ${esc(people[doc.by]?.name ?? "")} · edited ${esc(doc.updated)}</p>
			${doc.body.map((p) => `<p>${esc(p)}</p>`).join("")}
		</article>`;
	}
	const docs = s.docs.filter((d) => d.project === s.projectId);
	return `<div class="nf-list">
		${docs
			.map(
				(d) => `<button type="button" class="nf-row" data-act="open-doc" data-id="${d.id}" data-key="doc-${d.id}">
			${icon("doc")}<span class="nf-row-main"><strong>${esc(d.title)}</strong><small>${esc(people[d.by]?.name ?? "")} · edited ${esc(d.updated)}</small></span>
		</button>`,
			)
			.join("") || `<p class="nf-empty">No docs yet.</p>`}
	</div>`;
}

function automationRow(a: Automation) {
	return `<div class="nf-auto${a.on ? "" : " is-off"}">
		<span class="nf-auto-ico">${icon("bolt")}</span>
		<span class="nf-row-main"><strong>${esc(a.name)}</strong><small>When ${esc(a.when.toLowerCase())} → ${esc(a.then.toLowerCase())}</small><small class="nf-runs">${a.runs.toLocaleString("en-US")} runs</small></span>
		<button type="button" class="nf-btn-ghost sm" data-act="auto-run" data-id="${a.id}" data-key="run-${a.id}"${a.on ? "" : " disabled"}>Run now</button>
		<button type="button" class="nf-switch" role="switch" aria-checked="${a.on}" aria-label="${esc(a.name)}" data-act="auto-toggle" data-id="${a.id}" data-key="sw-${a.id}"><i></i></button>
	</div>`;
}

function renderProject(s: State) {
	const p = project(s);
	const tabs: [Tab, string][] = [
		["board", "Board"],
		["timeline", "Timeline"],
		["docs", "Docs"],
		["automations", "Automations"],
	];
	const members = [...new Set(projectTasks(s).flatMap((t) => t.assignees))].slice(0, 4);
	const body =
		s.tab === "board"
			? renderBoard(s)
			: s.tab === "timeline"
				? renderTimeline(s)
				: s.tab === "docs"
					? renderDocs(s)
					: `<div class="nf-list">${s.automations.map(automationRow).join("")}</div>`;
	return `${viewHead(p.name, `Projects / ${p.team}`, `${faces(members)}<button type="button" class="nf-btn-white sm" data-act="share" data-key="share">Share</button>`)}
	<div class="nf-tabs" role="tablist" aria-label="Project views">
		${tabs
			.map(
				([id, label]) =>
					`<button type="button" role="tab" aria-selected="${s.tab === id}" class="${s.tab === id ? "is-active" : ""}" data-act="tab" data-tab="${id}" data-key="tab-${id}">${label}${id === "automations" ? ` <b>${s.automations.filter((a) => a.on).length}</b>` : id === "docs" ? ` <b>${s.docs.filter((d) => d.project === s.projectId).length}</b>` : ""}</button>`,
			)
			.join("")}
	</div>
	<div class="nf-body" data-scroll="p-${s.projectId}-${s.tab}">${body}</div>`;
}

function renderHome(s: State) {
	const mine = myOpenTasks(s).sort((a, b) => a.dueDay - b.dueDay);
	const inReview = s.tasks.filter((t) => t.status === "review").length;
	const doneWeek = 15 + s.tasks.filter((t) => t.status === "done").length;
	return `${viewHead("Good morning, Alex", "Wednesday, March 11")}
	<div class="nf-body" data-scroll="home">
		<div class="nf-stats">
			<div><small>Due soon</small><strong>${mine.filter((t) => t.dueDay <= TODAY + 3).length}</strong></div>
			<div><small>In review</small><strong>${inReview}</strong></div>
			<div><small>Done this week</small><strong>${doneWeek}</strong></div>
		</div>
		<div class="nf-two">
			<section><h3>Up next for you</h3><div class="nf-list">
				${mine
					.slice(0, 4)
					.map(
						(t) => `<button type="button" class="nf-row" data-act="open-task" data-id="${t.id}" data-key="home-${t.id}">
					<span class="nf-dot" style="background:${project(s, t.project).color}"></span>
					<span class="nf-row-main"><strong>${esc(t.title)}</strong><small>${esc(project(s, t.project).name)}</small></span>
					<span class="nf-due${isOverdue(t) ? " is-late" : ""}">${dueLabel(t.dueDay)}</span></button>`,
					)
					.join("") || `<p class="nf-empty">You're all caught up.</p>`}
			</div></section>
			<section><h3>Projects</h3><div class="nf-list">
				${projects
					.map((p) => {
						const pct = progressOf(s, p.id);
						return `<button type="button" class="nf-row" data-act="project" data-id="${p.id}" data-key="home-p-${p.id}">
						<span class="nf-row-main"><strong>${esc(p.name)}</strong><span class="nf-progress"><i style="width:${Math.max(pct, 3)}%;background:${p.color}"></i></span></span>
						<span class="nf-pct">${pct}%</span></button>`;
					})
					.join("")}
			</div></section>
		</div>
		<section class="nf-activity"><h3>Recent activity</h3>
			${s.activity
				.slice(0, 5)
				.map((a) => `<p>${avatar(a.who, "xs")}<span><b>${esc(people[a.who]?.name.split(" ")[0] ?? "Axiren")}</b> ${esc(a.text)}</span><time>${esc(a.time)}</time></p>`)
				.join("")}
		</section>
	</div>`;
}

function renderMyTasks(s: State) {
	const mine = s.tasks.filter((t) => t.assignees.includes(ME)).sort((a, b) => a.dueDay - b.dueDay);
	const groups: [string, Task[]][] = [
		["Overdue", mine.filter((t) => isOverdue(t))],
		["Today", mine.filter((t) => t.status !== "done" && t.dueDay === TODAY)],
		["This week", mine.filter((t) => t.status !== "done" && t.dueDay > TODAY && t.dueDay <= TODAY + 6)],
		["Later", mine.filter((t) => t.status !== "done" && t.dueDay > TODAY + 6)],
		["Completed", mine.filter((t) => t.status === "done")],
	];
	return `${viewHead("My tasks", `${myOpenTasks(s).length} open · sorted by due date`)}
	<div class="nf-body" data-scroll="tasks">
		${groups
			.filter(([, list]) => list.length)
			.map(
				([label, list]) => `<section class="nf-group"><h3>${label} <em>${list.length}</em></h3>
				${list
					.map(
						(t) => `<div class="nf-taskline${t.status === "done" ? " is-done" : ""}">
					<button type="button" class="nf-check" role="checkbox" aria-checked="${t.status === "done"}" aria-label="Complete ${esc(t.title)}" data-act="toggle-done" data-id="${t.id}" data-key="chk-${t.id}"></button>
					<button type="button" class="nf-taskline-main" data-act="open-task" data-id="${t.id}" data-key="tl-open-${t.id}">
						<strong>${esc(t.title)}</strong><small><span class="nf-dot" style="background:${project(s, t.project).color}"></span>${esc(project(s, t.project).name)}</small>
					</button>
					<span class="nf-due${isOverdue(t) ? " is-late" : ""}">${dueLabel(t.dueDay)}</span>
				</div>`,
					)
					.join("")}</section>`,
			)
			.join("")}
	</div>`;
}

function renderInbox(s: State) {
	const items = s.inboxFilter === "unread" ? s.inbox.filter((i) => !i.read) : s.inbox;
	const kindIcon: Record<string, string> = {
		mention: icon("at"),
		automation: icon("bolt"),
		comment: icon("comment"),
		ai: icon("spark"),
		assign: icon("tasks"),
	};
	return `${viewHead("Inbox", `${unreadCount(s)} unread`, `<button type="button" class="nf-btn-ghost sm" data-act="inbox-read-all" data-key="read-all"${unreadCount(s) ? "" : " disabled"}>Mark all read</button>`)}
	<div class="nf-tabs" role="tablist" aria-label="Inbox filter">
		<button type="button" role="tab" aria-selected="${s.inboxFilter === "all"}" class="${s.inboxFilter === "all" ? "is-active" : ""}" data-act="inbox-filter" data-filter="all" data-key="if-all">All</button>
		<button type="button" role="tab" aria-selected="${s.inboxFilter === "unread"}" class="${s.inboxFilter === "unread" ? "is-active" : ""}" data-act="inbox-filter" data-filter="unread" data-key="if-unread">Unread <b>${unreadCount(s)}</b></button>
	</div>
	<div class="nf-body" data-scroll="inbox-${s.inboxFilter}"><div class="nf-list">
		${items
			.map(
				(i) => `<button type="button" class="nf-row nf-inbox${i.read ? "" : " is-unread"}" data-act="open-inbox" data-id="${i.id}" data-key="in-${i.id}">
			<span class="nf-kind">${kindIcon[i.kind]}</span>
			<span class="nf-row-main"><strong>${esc(i.who === "AX" ? "Axiren AI" : (people[i.who]?.name ?? ""))}</strong><small>${esc(i.text)}</small></span>
			<time>${esc(i.time)}</time>${i.read ? "" : `<span class="nf-unread" aria-label="Unread"></span>`}
		</button>`,
			)
			.join("") || `<p class="nf-empty">Nothing unread. Nice.</p>`}
	</div></div>`;
}

function renderAutomations(s: State) {
	const on = s.automations.filter((a) => a.on).length;
	return `${viewHead("Automations", `${on} of ${s.automations.length} running · ${s.automations.reduce((n, a) => n + a.runs, 0).toLocaleString("en-US")} runs`)}
	<div class="nf-body" data-scroll="autos"><div class="nf-list">${s.automations.map(automationRow).join("")}</div>
	<p class="nf-hint">Tip: drag a card into <b>Review</b> on any board and watch “Review handoff” run.</p></div>`;
}

function renderRoadmap(s: State) {
	const months = ["Jan", "Feb", "Mar"];
	return `${viewHead("Roadmap", "Q1 · all projects")}
	<div class="nf-body" data-scroll="roadmap">
		<div class="nf-rm">
			<div class="nf-rm-head">${months.map((m) => `<span>${m}</span>`).join("")}</div>
			<span class="nf-rm-today" style="left:${(6.4 / 12) * 100}%"><em>Today</em></span>
			${projects
				.map((p) => {
					const pct = progressOf(s, p.id);
					return `<div class="nf-rm-row"><button type="button" class="nf-rm-bar" data-act="project" data-id="${p.id}" data-key="rm-${p.id}" style="left:${(p.start / 12) * 100}%;width:${(p.length / 12) * 100}%;--c:${p.color}">
					<i style="width:${pct}%"></i><span>${esc(p.name)}</span><b>${pct}%</b></button></div>`;
				})
				.join("")}
		</div>
		<p class="nf-hint">Click a project to open its board.</p>
	</div>`;
}

export function renderMain(s: State) {
	const inner =
		s.view === "home"
			? renderHome(s)
			: s.view === "tasks"
				? renderMyTasks(s)
				: s.view === "inbox"
					? renderInbox(s)
					: s.view === "automations"
						? renderAutomations(s)
						: s.view === "roadmap"
							? renderRoadmap(s)
							: renderProject(s);
	return mobileNav(s) + inner;
}

/* ------------------------------------------------------------------ AI panel */

export function draftUpdate(s: State) {
	const p = project(s);
	const tasks = projectTasks(s);
	const by = (st: Status) => tasks.filter((t) => t.status === st);
	const risks = risksFor(s, p.id);
	const lines = [
		`${p.name}: weekly update`,
		``,
		`Progress: ${by("done").length} done, ${by("review").length} in review, ${by("doing").length} in progress, ${by("todo").length} to do (${progressOf(s, p.id)}% complete). Target: ${day(p.dueDay)}.`,
		risks.length
			? `Needs attention: ${risks.map((t) => `${t.title} (${people[t.assignees[0]]?.name.split(" ")[0] ?? "unassigned"}${t.blocked ? ", blocked" : ", overdue"})`).join("; ")}.`
			: `Needs attention: nothing — everything is on schedule.`,
		by("doing").length
			? `Next: finish ${by("doing")
					.map((t) => t.title)
					.slice(0, 2)
					.join(" and ")}.`
			: `Next: pick up the top item from To do.`,
	];
	return lines.join("\n");
}

export function answer(s: State, q: string) {
	const text = q.toLowerCase();
	const p = project(s);
	const risks = risksFor(s, s.view === "project" ? p.id : undefined);
	if (/block|risk|stuck|late|overdue/.test(text)) {
		return risks.length
			? `${risks.length} ${risks.length === 1 ? "task needs" : "tasks need"} attention: ${risks.map((t) => `“${t.title}” (${t.blocked ? "blocked" : "overdue"}, ${people[t.assignees[0]]?.name ?? "unassigned"})`).join(", ")}.`
			: "Nothing is blocked or overdue right now.";
	}
	if (/due|week|deadline|today/.test(text)) {
		const soon = myOpenTasks(s).filter((t) => t.dueDay <= TODAY + 6).sort((a, b) => a.dueDay - b.dueDay);
		return soon.length
			? `You have ${soon.length} due this week: ${soon.map((t) => `${t.title} (${dueLabel(t.dueDay)})`).join(", ")}.`
			: "Nothing of yours is due this week.";
	}
	if (/inbox|unread|mention|notif/.test(text)) {
		const u = s.inbox.filter((i) => !i.read);
		return u.length ? `${u.length} unread: ${u.map((i) => i.text).join(" · ")}` : "Your inbox is clear.";
	}
	if (/summar|status|progress|how.*going/.test(text)) {
		return `${p.name} is ${progressOf(s, p.id)}% complete with ${projectTasks(s).filter((t) => t.status === "review").length} tasks in review. Target date is ${day(p.dueDay)}.`;
	}
	if (/who|owner|assign/.test(text)) {
		const counts = new Map<string, number>();
		projectTasks(s)
			.filter((t) => t.status !== "done")
			.forEach((t) => t.assignees.forEach((a) => counts.set(a, (counts.get(a) ?? 0) + 1)));
		return `Open work on ${p.name}: ${[...counts].map(([id, n]) => `${people[id]?.name.split(" ")[0]} ${n}`).join(", ")}.`;
	}
	return "This is a demo, so I only know about this workspace. Try asking what's blocking the project, what's due this week, or for a summary.";
}

export function renderAI(s: State) {
	const p = project(s);
	const inProject = s.view === "project";
	const risks = risksFor(s, inProject ? p.id : undefined);
	const head = `<div class="nf-ai-head">
		<span class="nf-orb">${icon("spark")}</span>
		<span><strong>Axiren AI</strong><small>${s.ai.mode === "chat" ? "Ask anything about this workspace" : s.ai.mode === "draft" ? "Drafting a status update" : inProject ? "Project summary" : "Workspace summary"}</small></span>
		<button type="button" class="nf-icon-btn nf-ai-close" data-act="ai-sheet-close" aria-label="Close Axiren AI">${icon("close")}</button>
	</div>`;

	if (s.ai.mode === "draft") {
		const typing = s.ai.shown < s.ai.draft.length;
		const shown = s.ai.draft.slice(0, s.ai.shown);
		return `${head}
		<div class="nf-draft" aria-live="polite">${esc(shown).replace(/\n/g, "<br />")}${typing ? '<span class="nf-caret"></span>' : ""}</div>
		<div class="nf-ai-actions">
			<button type="button" class="nf-btn-white sm" data-act="ai-copy" data-key="ai-copy"${typing ? " disabled" : ""}>Copy</button>
			<button type="button" class="nf-btn-ghost sm" data-act="ai-draft" data-key="ai-regen"${typing ? " disabled" : ""}>Regenerate</button>
			<button type="button" class="nf-btn-ghost sm" data-act="ai-summary" data-key="ai-back">Back</button>
		</div>`;
	}

	if (s.ai.mode === "chat") {
		const chips = ["What's blocking this project?", "What's due this week?", "Summarize my inbox"];
		return `${head}
		<div class="nf-chat" data-scroll="chat" aria-live="polite">
			${s.ai.chat.length ? "" : `<p class="nf-chat-hint">Try one of these:</p>`}
			${s.ai.chat.map((m) => `<p class="nf-msg nf-msg-${m.role}">${esc(m.text)}</p>`).join("")}
		</div>
		<div class="nf-chips">${chips.map((c, i) => `<button type="button" data-act="ai-ask" data-q="${esc(c)}" data-key="chip-${i}">${esc(c)}</button>`).join("")}</div>
		<form class="nf-ask-form" data-form="ask">
			<input name="q" type="text" placeholder="Ask Axiren…" aria-label="Ask Axiren a question" autocomplete="off" maxlength="120" data-key="ask-input" />
			<button type="submit" class="nf-btn-white sm">Ask</button>
		</form>
		<button type="button" class="nf-link" data-act="ai-summary" data-key="ai-back2">← Back to summary</button>`;
	}

	const total = inProject ? projectTasks(s).length : s.tasks.length;
	const done = inProject ? projectTasks(s).filter((t) => t.status === "done").length : s.tasks.filter((t) => t.status === "done").length;
	return `${head}
	<p class="nf-ai-text">${
		inProject
			? `${risks.length ? "Mostly on track" : "On track"} for <b>${day(p.dueDay)}</b>. ${done} of ${total} tasks done.`
			: `${s.tasks.filter((t) => t.status !== "done").length} open tasks across ${projects.length} projects.`
	} ${risks.length ? `${risks.length} need${risks.length === 1 ? "s" : ""} attention:` : "Nothing needs attention."}</p>
	<div class="nf-risks">
		${risks
			.slice(0, 3)
			.map(
				(t) => `<button type="button" data-act="open-task" data-id="${t.id}" data-key="risk-${t.id}"><span class="nf-risk-dot${t.blocked ? "" : " warn"}"></span>${esc(t.title)} ${t.blocked ? "is blocked" : "is overdue"}</button>`,
			)
			.join("")}
	</div>
	${inProject ? `<button type="button" class="nf-btn-white" data-act="ai-draft" data-key="ai-draft">Draft status update</button>` : ""}
	<button type="button" class="nf-btn-ghost" data-act="ai-chat" data-key="ai-chat">${icon("spark")} Ask Axiren</button>
	<div class="nf-ai-stat"><small>Done this week</small><strong>${15 + s.tasks.filter((t) => t.status === "done").length} tasks</strong>
		<span class="nf-bars">${[30, 45, 38, 60, 52, 75, 90].map((h) => `<i style="height:${h}%"></i>`).join("")}</span></div>`;
}

/* ------------------------------------------------------------------ overlays */

export function renderDrawer(s: State) {
	const t = s.tasks.find((x) => x.id === s.openTaskId);
	if (!t) return "";
	const p = project(s, t.project);
	const statuses: Status[] = ["todo", "doing", "review", "done"];
	return `<div class="nf-scrim" data-act="close-drawer"></div>
	<aside class="nf-drawer" role="dialog" aria-label="Task: ${esc(t.title)}">
		<div class="nf-drawer-head">
			<span class="nf-crumb"><span class="nf-dot" style="background:${p.color}"></span>${esc(p.name)}</span>
			<button type="button" class="nf-icon-btn" data-act="close-drawer" data-key="drawer-close" aria-label="Close task">${icon("close")}</button>
		</div>
		<h3 class="nf-drawer-title">${esc(t.title)}</h3>
		<div class="nf-seg" role="group" aria-label="Status">
			${statuses.map((st) => `<button type="button" aria-pressed="${t.status === st}" class="${t.status === st ? "is-active" : ""}" data-act="set-status" data-id="${t.id}" data-status="${st}" data-key="st-${st}">${STATUS_LABEL[st]}</button>`).join("")}
		</div>
		<dl class="nf-props">
			<div><dt>Owners</dt><dd>${t.assignees.map((a) => `${avatar(a, "xs")} ${esc(people[a]?.name.split(" ")[0] ?? "")}`).join(" ")}</dd></div>
			<div><dt>Due</dt><dd class="${isOverdue(t) ? "is-late" : ""}">${dueLabel(t.dueDay)}${isOverdue(t) ? " · overdue" : ""}</dd></div>
			<div><dt>Tag</dt><dd><span class="nf-tag nf-tone-${t.tone}">${esc(t.tag)}</span>${t.blocked ? ` <span class="nf-flag nf-flag-red">Blocked</span>` : ""}</dd></div>
		</dl>
		<p class="nf-desc">${esc(t.description)}</p>
		<div class="nf-checklist">
			<h4>Checklist ${t.checklist.length ? `<em>${t.checklist.filter((c) => c.done).length}/${t.checklist.length}</em>` : ""}</h4>
			${t.checklist.map((c, i) => `<button type="button" class="nf-checkitem${c.done ? " is-done" : ""}" role="checkbox" aria-checked="${c.done}" data-act="check-item" data-id="${t.id}" data-index="${i}" data-key="ci-${i}"><span class="nf-check"></span>${esc(c.text)}</button>`).join("")}
			<button type="button" class="nf-link" data-act="ai-breakdown" data-id="${t.id}" data-key="breakdown">${icon("spark")} Break it down with Axiren</button>
		</div>
		<div class="nf-comments">
			<h4>Comments</h4>
			${t.comments.map((c) => `<p>${avatar(c.who, "xs")}<span><b>${esc(people[c.who]?.name.split(" ")[0] ?? "")}</b> ${esc(c.text)}</span><time>${esc(c.time)}</time></p>`).join("") || `<p class="nf-empty">No comments yet.</p>`}
			<form class="nf-ask-form" data-form="comment" data-id="${t.id}">
				<input name="c" type="text" placeholder="Write a comment…" aria-label="Write a comment" autocomplete="off" maxlength="140" data-key="comment-input" />
				<button type="submit" class="nf-btn-white sm">Send</button>
			</form>
		</div>
		${t.status !== "done" ? `<button type="button" class="nf-btn-white nf-complete" data-act="set-status" data-id="${t.id}" data-status="done" data-key="complete">✓ Mark complete</button>` : `<p class="nf-done-badge">✓ Completed</p>`}
	</aside>`;
}

export interface PaletteItem {
	label: string;
	sub: string;
	act: string;
	id?: string;
	view?: View;
}

export function paletteItems(s: State): PaletteItem[] {
	const q = s.palette.query.trim().toLowerCase();
	const views: PaletteItem[] = (
		[
			["home", "Go to Home"],
			["tasks", "Go to My tasks"],
			["inbox", "Go to Inbox"],
			["automations", "Go to Automations"],
			["roadmap", "Go to Roadmap"],
		] as [View, string][]
	).map(([view, label]) => ({ label, sub: "View", act: "view", view }));
	const projs: PaletteItem[] = projects.map((p) => ({ label: p.name, sub: `Project · ${p.team}`, act: "project", id: p.id }));
	const tasks: PaletteItem[] = s.tasks.map((t) => ({ label: t.title, sub: `Task · ${project(s, t.project).name}`, act: "open-task", id: t.id }));
	const all = [...views, ...projs, ...tasks];
	return (q ? all.filter((i) => i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)) : [...views, ...projs]).slice(0, 8);
}

export function renderPalette(s: State) {
	if (!s.palette.open) return "";
	const items = paletteItems(s);
	return `<div class="nf-scrim" data-act="palette-close"></div>
	<div class="nf-palette" role="dialog" aria-label="Search">
		<div class="nf-palette-input">${icon("search")}
			<input type="text" value="${esc(s.palette.query)}" placeholder="Search tasks, projects and views…" aria-label="Search" aria-controls="nf-results" autocomplete="off" data-key="palette-input" data-palette-input />
			<kbd>esc</kbd>
		</div>
		<ul id="nf-results" role="listbox">
			${items
				.map(
					(it, i) => `<li role="option" aria-selected="${i === s.palette.index}"><button type="button" class="${i === s.palette.index ? "is-active" : ""}" data-act="${it.act}" ${it.id ? `data-id="${it.id}"` : ""} ${it.view ? `data-view="${it.view}"` : ""} data-from-palette="1">
				<span>${esc(it.label)}</span><small>${esc(it.sub)}</small></button></li>`,
				)
				.join("") || `<li class="nf-empty">No results for “${esc(s.palette.query)}”.</li>`}
		</ul>
	</div>`;
}

export function renderOverlay(s: State) {
	return renderDrawer(s) + renderPalette(s);
}
