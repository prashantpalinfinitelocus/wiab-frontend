import { connection } from "next/server";
import type { NextRequest } from "next/server";

import { isPartner, partnerDestination, partnerSite } from "@/app/lib/server/partners";

/** The sign-in link holds a single-use token: never cache it, and don't tell the partner where the player came from. */
const noStore = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

function redirectTo(location: string): Response {
	return new Response(null, { status: 302, headers: { ...noStore, Location: location } });
}

/** /go/<partner>: opens a partner site (Sprite Joke in a Bottle) signed in as the same player, like District → Zomato.
 * Linked with a plain <a>, never next/link, so nothing prefetches it and mints a token. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/go/[partner]">) {
	await connection();
	const { partner } = await ctx.params;
	if (!isPartner(partner)) return new Response("Not found", { status: 404, headers: noStore });
	try {
		return redirectTo(await partnerDestination(partner));
	} catch (err) {
		console.error("partner redirect failed", { partner, error: err instanceof Error ? err.message : String(err) });
		return redirectTo(partnerSite(partner));
	}
}

/** HEAD (link checkers, previews) never mints a token: it only says where the partner lives. */
export async function HEAD(_req: NextRequest, ctx: RouteContext<"/go/[partner]">) {
	await connection();
	const { partner } = await ctx.params;
	if (!isPartner(partner)) return new Response(null, { status: 404, headers: noStore });
	return redirectTo(partnerSite(partner));
}
