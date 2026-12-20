import Header from "@/app/components/Header/Header";
import { getMe, getWins } from "@/app/lib/server/queries";
import { hasSession } from "@/app/lib/server/session";

/** points: null = signed out; undefined = the API is unreachable (the pill stays blank rather than breaking the page). */
async function loadPlayer(): Promise<{ points: number | null | undefined; name?: string; mobile?: string }> {
	// Outside the try: reading cookies is what marks this as request-time, and the prerender's bail-out must not be caught.
	if (!(await hasSession())) return { points: null };
	try {
		const [wins, me] = await Promise.all([getWins(), getMe().catch(() => null)]);
		return { points: wins ? wins.points : null, name: me?.name || undefined, mobile: me?.mobile ? me.mobile.slice(-10) : undefined };
	} catch (err) {
		console.error("header points unavailable", err);
		return { points: undefined };
	}
}

/** The header with the player's real points (or Log in when signed out). Render inside <Suspense>. */
export default async function HeaderWithPoints() {
	const { points, name, mobile } = await loadPlayer();
	return <Header points={points} name={name} mobile={mobile} />;
}
