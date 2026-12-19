/**
 * Seed data for the interactive NexaFlow demo in the hero.
 * Everything is fictional. "Today" in the demo is March 11.
 */

export const TODAY = 11; // day of March
export const ME = "AN";

export type Status = "todo" | "doing" | "review" | "done";
export type Tone = "violet" | "pink" | "cyan" | "blue" | "green" | "orange";

export interface Person {
	id: string;
	name: string;
	color: string;
}

export interface Project {
	id: string;
	name: string;
	team: string;
	color: string;
	lead: string;
	dueDay: number;
	start: number; // roadmap: week offset 0-11
	length: number; // roadmap: weeks
}

export interface Task {
	id: string;
	project: string;
	title: string;
	status: Status;
	tag: string;
	tone: Tone;
	assignees: string[];
	dueDay: number;
	startDay: number; // timeline, day of March
	days: number;
	description: string;
	checklist: { text: string; done: boolean }[];
	comments: { who: string; text: string; time: string }[];
	blocked?: boolean;
}

export interface InboxItem {
	id: string;
	kind: "mention" | "automation" | "comment" | "ai" | "assign";
	who: string;
	text: string;
	taskId?: string;
	time: string;
	read: boolean;
}

export interface Automation {
	id: string;
	name: string;
	when: string;
	then: string;
	runs: number;
	on: boolean;
	project?: string;
}

export interface Doc {
	id: string;
	project: string;
	title: string;
	by: string;
	updated: string;
	body: string[];
}

export interface Activity {
	who: string;
	text: string;
	time: string;
}

export const people: Record<string, Person> = {
	AN: { id: "AN", name: "Alex Morgan", color: "linear-gradient(145deg,#6366f1,#8b5cf6)" },
	JL: { id: "JL", name: "Jordan Lee", color: "linear-gradient(145deg,#0ea5e9,#22d3ee)" },
	SR: { id: "SR", name: "Sophia Rahman", color: "linear-gradient(145deg,#f97316,#fb7185)" },
	MC: { id: "MC", name: "Maya Chen", color: "linear-gradient(145deg,#8b5cf6,#d946ef)" },
	DB: { id: "DB", name: "Daniel Brooks", color: "linear-gradient(145deg,#16a34a,#14b8a6)" },
	OH: { id: "OH", name: "Olivia Hart", color: "linear-gradient(145deg,#eab308,#f97316)" },
	EC: { id: "EC", name: "Ethan Cole", color: "linear-gradient(145deg,#64748b,#94a3b8)" },
};

export const projects: Project[] = [
	{ id: "onb", name: "Onboarding v2", team: "Product", color: "#818cf8", lead: "MC", dueDay: 18, start: 2, length: 6 },
	{ id: "brand", name: "Brand refresh", team: "Design", color: "#c084fc", lead: "SR", dueDay: 25, start: 0, length: 5 },
	{ id: "api", name: "API v3", team: "Engineering", color: "#fb923c", lead: "EC", dueDay: 29, start: 4, length: 7 },
	{ id: "launch", name: "Launch campaign", team: "Marketing", color: "#4ade80", lead: "OH", dueDay: 31, start: 7, length: 5 },
];

const t = (
	id: string,
	project: string,
	title: string,
	status: Status,
	tag: string,
	tone: Tone,
	assignees: string[],
	dueDay: number,
	startDay: number,
	days: number,
	description: string,
	checklist: [string, boolean][] = [],
	extra: Partial<Task> = {},
): Task => ({
	id,
	project,
	title,
	status,
	tag,
	tone,
	assignees,
	dueDay,
	startDay,
	days,
	description,
	checklist: checklist.map(([text, done]) => ({ text, done })),
	comments: [],
	...extra,
});

export const seedTasks = (): Task[] => [
	// Onboarding v2
	t("t1", "onb", "Write welcome email sequence", "todo", "Content", "violet", ["OH"], 12, 9, 4,
		"Three emails over the first week: welcome, first project, invite your team.",
		[["Outline the three emails", true], ["Draft email 1", false], ["Review with Maya", false]]),
	t("t2", "onb", "Empty states for new workspaces", "todo", "Design", "pink", ["SR", "AN"], 14, 10, 5,
		"Friendly empty states for boards, inbox and docs that teach the next step.",
		[["Board empty state", false], ["Inbox empty state", false]]),
	t("t3", "onb", "Track activation events", "todo", "Data", "cyan", ["EC"], 15, 11, 5,
		"Send 'first task created', 'first invite' and 'first automation' events."),
	t("t4", "onb", "Guided import from other tools", "doing", "Product", "blue", ["JL", "DB"], 13, 3, 11,
		"Import projects, tasks, owners, dates and comments from common tools in one guided flow.",
		[["CSV import", true], ["Field mapping screen", true], ["Owner matching", false], ["Progress + error states", false]],
		{ comments: [{ who: "JL", text: "Mapping screen is in staging. Owner matching next.", time: "1h" }] }),
	t("t5", "onb", "Checklist for the first project", "doing", "Design", "pink", ["SR"], 10, 4, 7,
		"A short, dismissible checklist that guides a new team through its first project.",
		[["Wireframes", true], ["Visual design", false]], { blocked: false }),
	t("t6", "onb", "Homepage QA", "review", "QA", "green", ["MC", "AN"], 11, 6, 5,
		"Cross-browser and mobile QA for the new onboarding homepage.",
		[["Chrome / Safari / Firefox", true], ["iOS + Android", true], ["Accessibility pass", false]]),
	t("t7", "onb", "API docs for imports", "review", "Docs", "orange", ["JL"], 8, 2, 7,
		"Public docs for the import endpoints, with examples.", [["Endpoints", true], ["Examples", false]],
		{ blocked: true, comments: [{ who: "MC", text: "This is blocking the import launch. Can we ship examples by Friday?", time: "3h" }] }),
	t("t8", "onb", "Onboarding success metrics", "done", "Data", "cyan", ["EC"], 6, 2, 4, "Define what a successfully onboarded team looks like."),

	// Brand refresh
	t("b1", "brand", "New logo exploration", "done", "Design", "pink", ["SR"], 5, 2, 4, "Explore three directions for the new mark."),
	t("b2", "brand", "Color and type system", "review", "Design", "pink", ["SR", "AN"], 12, 6, 7,
		"Final palette, type scale and usage rules.", [["Palette", true], ["Type scale", true], ["Usage rules", false]]),
	t("b3", "brand", "Update website hero", "doing", "Web", "blue", ["DB"], 17, 10, 8, "Apply the new brand to the homepage hero."),
	t("b4", "brand", "Social templates", "todo", "Content", "violet", ["OH"], 20, 15, 6, "Templates for launch posts and stories."),
	t("b5", "brand", "Brand guidelines PDF", "todo", "Docs", "orange", ["SR"], 24, 18, 6, "One shareable guide for partners."),

	// API v3
	t("a1", "api", "Rate limiting", "doing", "Backend", "cyan", ["EC", "DB"], 14, 4, 10, "Per-workspace rate limits with clear headers."),
	t("a2", "api", "Webhooks v2", "todo", "Backend", "cyan", ["DB"], 21, 12, 10, "Retries, signatures and a delivery log."),
	t("a3", "api", "SDK for TypeScript", "todo", "DX", "violet", ["JL", "AN"], 25, 16, 9, "Typed client generated from the OpenAPI spec."),
	t("a4", "api", "Deprecation notices", "review", "Docs", "orange", ["EC"], 12, 8, 4, "Email and dashboard notices for v2 endpoints."),
	t("a5", "api", "Load testing", "todo", "QA", "green", ["DB"], 27, 20, 7, "Run load tests against staging before launch."),

	// Launch campaign
	t("l1", "launch", "Launch video script", "doing", "Content", "violet", ["OH", "AN"], 16, 8, 8, "90-second script for the launch video."),
	t("l2", "launch", "Press kit", "todo", "PR", "pink", ["OH"], 22, 14, 8, "Screenshots, logos, founder quotes and fact sheet."),
	t("l3", "launch", "Product Hunt page", "todo", "Growth", "green", ["MC"], 28, 20, 8, "Gallery, tagline and first comment."),
	t("l4", "launch", "Customer stories", "review", "Content", "violet", ["OH"], 13, 6, 7, "Three short stories from beta teams."),
];

export const seedInbox = (): InboxItem[] => [
	{ id: "i1", kind: "mention", who: "MC", text: "mentioned you on “Homepage QA”: can you sign off the accessibility pass?", taskId: "t6", time: "12m", read: false },
	{ id: "i2", kind: "automation", who: "NX", text: "Automation moved “Homepage QA” to Review and pinged Maya", taskId: "t6", time: "40m", read: false },
	{ id: "i3", kind: "assign", who: "SR", text: "assigned you to “Empty states for new workspaces”", taskId: "t2", time: "2h", read: true },
	{ id: "i4", kind: "comment", who: "JL", text: "commented on “Guided import”: mapping screen is in staging", taskId: "t4", time: "3h", read: true },
	{ id: "i5", kind: "ai", who: "NX", text: "Nexa AI: 1 task in Onboarding v2 is overdue and blocking the launch", taskId: "t7", time: "5h", read: true },
];

export const seedAutomations = (): Automation[] => [
	{ id: "au1", name: "Review handoff", when: "A task moves to Review", then: "Notify the project lead", runs: 1284, on: true },
	{ id: "au2", name: "Overdue nudge", when: "A task is 1 day overdue", then: "Ping the owner in Inbox", runs: 932, on: true },
	{ id: "au3", name: "Weekly digest", when: "Every Friday at 4pm", then: "Send a project summary", runs: 418, on: true },
	{ id: "au4", name: "New client onboarding", when: "A client is added", then: "Create the onboarding project", runs: 207, on: false },
];

export const seedDocs = (): Doc[] => [
	{ id: "d1", project: "onb", title: "Onboarding v2 — project brief", by: "MC", updated: "2d ago",
		body: [
			"Goal: get a new team from sign-up to their first finished project in under a day.",
			"Scope: guided import, first-project checklist, empty states and a three-email welcome sequence.",
			"Success: 60% of new workspaces create a task in the first hour and invite a teammate in the first day.",
		] },
	{ id: "d2", project: "onb", title: "Import field mapping spec", by: "JL", updated: "5h ago",
		body: ["Map title, owner, due date, status and comments. Unknown fields become custom fields.", "Owners match by email first, then by name."] },
	{ id: "d3", project: "onb", title: "Launch checklist", by: "AN", updated: "1d ago",
		body: ["QA sign-off, docs published, emails scheduled, metrics dashboard live.", "Go / no-go on March 17."] },
	{ id: "d4", project: "brand", title: "Brand principles", by: "SR", updated: "1w ago",
		body: ["Calm, precise, human.", "Use space generously; one accent colour per screen."] },
	{ id: "d5", project: "api", title: "API v3 migration guide", by: "EC", updated: "3d ago",
		body: ["Breaking changes, timelines and code samples for every endpoint that changes."] },
	{ id: "d6", project: "launch", title: "Launch messaging", by: "OH", updated: "4h ago",
		body: ["Headline: Bring your team’s best work into focus.", "Three proof points: automations, AI notes, one calm workspace."] },
];

export const seedActivity = (): Activity[] => [
	{ who: "NX", text: "ran Review handoff for “Homepage QA”", time: "40m" },
	{ who: "JL", text: "moved “Guided import” to In progress", time: "1h" },
	{ who: "MC", text: "commented on “API docs for imports”", time: "3h" },
	{ who: "SR", text: "completed “New logo exploration”", time: "1d" },
];
