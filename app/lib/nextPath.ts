/** Where to go after login: a same-site path from ?next=, never another origin. */
export function safeNext(raw: string | null | undefined): string | undefined {
	if (!raw || raw.length > 200 || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return undefined;
	return raw;
}

/** The current page's ?next=, read in the browser at submit time. */
export function currentNext(): string | undefined {
	return safeNext(new URLSearchParams(window.location.search).get("next"));
}

/** "&next=…" to carry the target through the login steps, or "". */
export const nextQuery = (next: string | undefined) => (next ? `&next=${encodeURIComponent(next)}` : "");
