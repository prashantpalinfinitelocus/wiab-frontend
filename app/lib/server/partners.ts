import "server-only";

import { ApiError, backend } from "./api";
import { serverEnv } from "./env";
import { hasSession } from "./session";

/** Partner sites a player can hop to already signed in (the API's /partners/{id}/sso). Adding one is one entry here
 * and one adapter in the API. */
const partners = {
	jiab: { siteUrl: () => serverEnv.jiabSiteUrl },
} as const satisfies Record<string, { siteUrl: () => string }>;

export type PartnerId = keyof typeof partners;

/** Query parameter the partner's sign-in link carries its single-use token in. */
const TOKEN_PARAM = "sso_token";

export function isPartner(id: string): id is PartnerId {
	return Object.hasOwn(partners, id);
}

export function partnerSite(id: PartnerId): string {
	return partners[id].siteUrl();
}

/** True when the URL stays on the partner's own site (same scheme, host and port) and carries a sign-in token, so a
 * bad API answer can't turn /go/* into an open redirect. */
function isPartnerSignIn(raw: string, site: string): boolean {
	try {
		const url = new URL(raw);
		return url.origin === new URL(site).origin && !url.username && !!url.searchParams.get(TOKEN_PARAM)?.trim();
	} catch {
		return false;
	}
}

/** Where to send the player: the partner's sign-in link when they are logged in here and the API can mint one,
 * else the partner's home page. Never throws. May refresh the session cookies, so call it where cookies can be set. */
export async function partnerDestination(id: PartnerId): Promise<string> {
	const site = partnerSite(id);
	try {
		if (!(await hasSession())) return site;
		const { redirect_url } = await backend<{ redirect_url: string }>(`/partners/${id}/sso`, {
			method: "POST",
			auth: true,
			refresh: true,
		});
		if (isPartnerSignIn(redirect_url, site)) return redirect_url;
		console.error("partner sign-in link rejected: not on the partner site", { partner: id });
	} catch (err) {
		// Logged without the URL or tokens; the player still reaches the partner, just not signed in.
		if (err instanceof ApiError) console.warn("partner sign-in unavailable", { partner: id, status: err.status, code: err.code });
		else console.error("partner sign-in failed", { partner: id, error: err instanceof Error ? err.message : String(err) });
	}
	return site;
}
