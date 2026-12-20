import "server-only";

/** Server-only settings. The backend URL never reaches the browser: every call goes
 * through a Server Action or a Server Component, so the network tab shows only page POSTs. */
export const serverEnv = {
	/** Base URL of the Go API including its base path, e.g. http://wiab-api:8080/backend/api/v1 */
	apiBaseUrl: (process.env.API_BASE_URL ?? "http://localhost:8130/backend/api/v1").replace(/\/+$/, ""),
	/** Secure cookies need HTTPS; the baremetal demo runs on plain HTTP. */
	secureCookies: (process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === "production" ? "true" : "false")) === "true",
	/** Header the API trusts for the player's IP (EDGE_IP_ENABLED on the API). */
	clientIpHeader: process.env.CLIENT_IP_HEADER ?? "X-Client-IP",
	requestTimeoutMs: Number(process.env.API_TIMEOUT_MS ?? 10000),
	/** Sprite Joke in a Bottle's site: where /go/jiab lands when the signed-in hand-off is not possible. */
	jiabSiteUrl: (process.env.JIAB_SITE_URL ?? "https://sprite-joke-in-a-bottle.coke2home.com").replace(/\/+$/, ""),
};
