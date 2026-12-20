import type { LeaderboardPeriod } from "@/app/lib/api-types";

/** Leaderboard periods run on IST calendar days, like the API: a day, a week from Monday, a calendar month. */

export const periods: { id: LeaderboardPeriod; label: string }[] = [
	{ id: "daily", label: "Daily" },
	{ id: "weekly", label: "Weekly" },
	{ id: "monthly", label: "Monthly" },
];

export const parsePeriod = (value: unknown): LeaderboardPeriod => periods.find((p) => p.id === value)?.id ?? "daily";

export const periodHref = (period: LeaderboardPeriod) => (period === "daily" ? "/leaderboard" : `/leaderboard?period=${period}`);

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** An instant as IST wall-clock fields, read with the getUTC* methods. */
const ist = (t: Date) => new Date(t.getTime() + IST_OFFSET_MS);
/** The instant of IST midnight on the given IST calendar date (month and day may overflow, as in Date.UTC). */
const istMidnight = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d) - IST_OFFSET_MS);

/** The period containing `now` as [start, end): IST midnights. */
export function periodWindow(period: LeaderboardPeriod, now: Date): { start: Date; end: Date } {
	const t = ist(now);
	const [y, m, d] = [t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()];
	if (period === "monthly") return { start: istMidnight(y, m, 1), end: istMidnight(y, m + 1, 1) };
	if (period === "weekly") {
		const sinceMonday = (t.getUTCDay() + 6) % 7;
		return { start: istMidnight(y, m, d - sinceMonday), end: istMidnight(y, m, d - sinceMonday + 7) };
	}
	return { start: istMidnight(y, m, d), end: istMidnight(y, m, d + 1) };
}

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
const dayMonth = fmt({ day: "numeric", month: "short" });
const dayOnly = fmt({ day: "numeric" });
const monthYear = fmt({ month: "long", year: "numeric" });

/** The date line under the tabs: "Today, 15 Dec", "Week of 14 to 20 Dec" or "December 2026". */
export function periodLabel(period: LeaderboardPeriod, start: Date, end: Date): string {
	if (period === "monthly") return monthYear.format(start);
	if (period === "daily") return `Today, ${dayMonth.format(start)}`;
	const last = new Date(end.getTime() - DAY);
	const sameMonth = ist(start).getUTCMonth() === ist(last).getUTCMonth();
	return `Week of ${(sameMonth ? dayOnly : dayMonth).format(start)} to ${dayMonth.format(last)}`;
}

/** The yellow chip: "Ends in 16 days", "Ends in 8 hrs", "Ends in 25 mins". */
export function endsIn(end: Date, now: Date): string {
	const left = Math.max(0, end.getTime() - now.getTime());
	const plural = (n: number, unit: string) => `Ends in ${n} ${unit}${n === 1 ? "" : "s"}`;
	if (left >= DAY) return plural(Math.floor(left / DAY), "day");
	if (left >= HOUR) return plural(Math.floor(left / HOUR), "hr");
	return plural(Math.max(1, Math.floor(left / 60000)), "min");
}

/** What the page shows for the period: its window (the API's `ends_at` when it sends one) and the two labels. */
export function periodInfo(period: LeaderboardPeriod, now: Date, endsAt?: string) {
	const window = periodWindow(period, now);
	const apiEnd = endsAt ? new Date(endsAt) : undefined;
	const end = apiEnd && !Number.isNaN(apiEnd.getTime()) ? apiEnd : window.end;
	return { label: periodLabel(period, window.start, end), endsIn: endsIn(end, now) };
}

/** The first campaign day (IST); the winners' calendar starts here. Keep in step with the API's CAMPAIGN_START_DAY. */
export const CAMPAIGN_START = "2026-12-01";

/** An IST calendar day as YYYY-MM-DD. */
export const istDay = (t: Date) => ist(t).toISOString().slice(0, 10);

/** A YYYY-MM-DD day (IST) as the instant of its midnight. */
export const dayStart = (day: string) => new Date(`${day}T00:00:00+05:30`);

/** The label of a closed period from the API's first and last day: "Week of 8 to 14 Dec", "November 2026". */
export const closedPeriodLabel = (period: LeaderboardPeriod, from: string, to: string) =>
	period === "daily" ? dayMonth.format(dayStart(from)) : periodLabel(period, dayStart(from), new Date(dayStart(to).getTime() + DAY));

export type LeaderboardViewName = "live" | "winners";

export const parseView = (value: unknown): LeaderboardViewName => (value === "winners" ? "winners" : "live");

/** The leaderboard URL for a view, period and (winners, daily) day. */
export function boardHref(view: LeaderboardViewName, period: LeaderboardPeriod, on?: string): string {
	if (view === "live") return periodHref(period);
	const q = new URLSearchParams({ view });
	if (period !== "daily") q.set("period", period);
	if (on) q.set("on", on);
	return `/leaderboard?${q}`;
}
