"use client";

/**
 * Intro animations (the Sprite water hero, the reel's ice) play once per login, not on every visit or refresh.
 * What was seen is kept in localStorage against the login stamp the server sets on each OTP login
 * (`wiab_login_at`, app/lib/server/session.ts); a new login, or none yet, has its own stamp.
 */

export const HERO_KEY = "wiab_hero_seen";
export const ICE_KEY = "wiab_ice_seen";
const LOGIN_COOKIE = "wiab_login_at";

/** The current login's stamp ("anon" before any login). Inlined into the pre-paint script below, keep in step. */
export const loginStamp = () => document.cookie.match(/(?:^|; )wiab_login_at=([^;]*)/)?.[1] ?? "anon";

const read = (key: string): { at: string; value: string } | null => {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
};

/** What was stored under `key` for this login ("" if nothing, or only for an earlier login). */
export const seenValue = (key: string) => {
	const v = read(key);
	return v && v.at === loginStamp() ? v.value : "";
};

export const markSeen = (key: string, value = "1") => {
	try {
		localStorage.setItem(key, JSON.stringify({ at: loginStamp(), value }));
	} catch {}
};

/**
 * Runs before first paint: marks <html data-hero-seen> when the hero already played for this login, so a refresh
 * never flashes it. Kept as a string because it is inlined in a <script>; it mirrors loginStamp and seenValue.
 */
export const heroSeenScript = `try{var m=document.cookie.match(/(?:^|; )${LOGIN_COOKIE}=([^;]*)/),a=m?m[1]:"anon",v=JSON.parse(localStorage.getItem("${HERO_KEY}")||"null");if(v&&v.at===a)document.documentElement.dataset.heroSeen="1"}catch(e){}`;
