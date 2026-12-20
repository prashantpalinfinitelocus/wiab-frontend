/**
 * GA4 events, as TU x RJM sends them (turjm-fe app/lib/analytics.ts): one gtag with the login method, user type and
 * hashed user ID kept for the visit. The gtag script loads only when NEXT_PUBLIC_GA_MEASUREMENT_ID is set (root
 * layout); until then events queue in window.dataLayer and go nowhere.
 */

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

export type LoginMethod = "otp" | "sso";
export type UserType = "new" | "returning";

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
	interface Window {
		dataLayer?: unknown[];
		gtag?: (...args: unknown[]) => void;
	}
}

// Kept for the visit (sessionStorage): how the player signed in. The hashed mobile is per player (localStorage).
const LOGIN_METHOD_KEY = "wiab_ga_login_method";
const USER_TYPE_KEY = "wiab_ga_user_type";
const USER_ID_KEY = "wiab_ga_user_id";

const read = (storage: () => Storage, key: string) => {
	try {
		return storage().getItem(key) ?? undefined;
	} catch {
		return undefined;
	}
};

const write = (storage: () => Storage, key: string, value: string) => {
	try {
		storage().setItem(key, value);
	} catch {
		// Storage blocked: the value lasts only for this page.
	}
};

const session = () => window.sessionStorage;
const local = () => window.localStorage;

/** The standard gtag queue, so events sent before the script loads (or without it) are kept in order. */
function gtag(...args: unknown[]) {
	window.dataLayer = window.dataLayer ?? [];
	window.gtag =
		window.gtag ??
		function queue() {
			// gtag.js reads the arguments object itself, not an array.
			// eslint-disable-next-line prefer-rest-params
			window.dataLayer!.push(arguments);
		};
	window.gtag(...args);
}

/** The address without the WhatsApp login token: /login/<token> is reported as /login, and no hash. */
export function cleanPageLocation(): string {
	const location = new URL(window.location.href);
	if (location.pathname.startsWith("/login/")) location.pathname = "/login";
	location.hash = "";
	return location.href;
}

/** At login: how the player signed in, and whether they just registered. */
export function setLogin(method: LoginMethod, userType: UserType) {
	write(session, LOGIN_METHOD_KEY, method);
	write(session, USER_TYPE_KEY, userType);
}

/** user_id = SHA-256 (hex) of the 10-digit mobile number; the number itself never leaves the browser. */
export async function setUserIdFromMobile(mobile: string) {
	try {
		const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(mobile));
		const userId = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
		write(local, USER_ID_KEY, userId);
		gtag("set", { user_id: userId });
	} catch {
		// No WebCrypto (insecure context): no user_id.
	}
}

/** Sends an event with the common params and the cleaned address as page_location. */
export function trackEvent(name: string, params: EventParams = {}) {
	const method = read(session, LOGIN_METHOD_KEY);
	gtag("event", name, {
		platform: "web",
		page_location: cleanPageLocation(),
		entry_source: method === "sso" ? "sso" : undefined,
		login_method: method,
		user_type: read(session, USER_TYPE_KEY),
		user_id: read(local, USER_ID_KEY),
		...params,
	});
}
