import { Suspense } from "react";

import HomeHero from "@/app/components/HomeHero/HomeHero";
import type { Reward } from "@/app/components/HomeRewards/HomeRewards";
import type { DailyTask } from "@/app/components/HomeTasks/HomeTasks";
import HomeWelcome from "@/app/components/HomeWelcome/HomeWelcome";
import type { Zone } from "@/app/components/HomeZones/HomeZones";
import { getMe } from "@/app/lib/server/queries";
import { hasSession } from "@/app/lib/server/session";
import { asset } from "@/app/lib/assets";

const canLolla = asset("/home3/can-lolla.webp");
const prizeLaminate = asset("/home3/prize-laminate.webp");
const prizePass = asset("/home3/prize-pass.webp");
const prizeSpotify = asset("/home3/prize-spotify.webp");
const freshBeatsTitle = asset("/home3/t-fresh-beats.webp");

// Welcome back (Figma D1 3468:10291): the prizes on the rewards ticker.
const rewards: Reward[] = [
	{ name: "Lollapalooza India tickets", image: prizePass },
	{ name: "Meet & greet with Sharvari", image: prizeLaminate },
	{ name: "Spotify Premium, 3 months", image: prizeSpotify },
];

// Freshness Zones (D1, D1b 3676:8011): Fresh Beats is live; the next zones are still to come.
const zones: Zone[] = [
	{
		id: "fresh-beats",
		live: true,
		name: "Fresh Beats",
		title: { src: freshBeatsTitle, height: 4.19 },
		status: "Live now",
		can: canLolla,
		href: "/spaces/fresh-beats",
	},
	{ id: "zone-2", live: false },
	{ id: "zone-3", live: false },
];

// Daily tasks (D1 3468:10340). Invite opens the referral block on the profile page.
const tasks: DailyTask[] = [
	{ id: "invite", title: "Bring your friends", body: "Points land when they sign up.", cta: "Invite", href: "/my-wins/profile?open=invite" },
	{ id: "play", title: "Play Fresh Tap", body: "One round a day earns points.", cta: "Play", href: "/fresh-tap" },
];

/** The player's first name for the greeting: undefined when logged out (null) or when the API can't say. */
async function loadPlayer(): Promise<{ signedIn: boolean; name?: string }> {
	if (!(await hasSession())) return { signedIn: false };
	try {
		const me = await getMe();
		// An expired session reads as logged out, as in the header.
		if (!me) return { signedIn: false };
		return { signedIn: true, name: me.name?.trim().split(/\s+/)[0] || undefined };
	} catch (err) {
		console.error("home player unavailable", err);
		return { signedIn: true };
	}
}

/** Below the hero, the same for everyone (final flows, D1): Welcome back with the rewards ticker, the Freshness Zones
 * and the daily tasks, where the page ends (no JIAB banner, socials or footer: JIAB has its own tab). Only the greeting
 * knows who is signed in. */
async function HomeBelow() {
	const player = await loadPlayer();
	return (
		<>
			<HomeWelcome name={player.name} guest={!player.signedIn} rewards={rewards} rewardsHref="/my-wins" zones={zones} tasks={tasks} />
		</>
	);
}

/** Home (Figma 01 Homepage 3468:1208). The hero (opening and reveal on scroll) plays once per login and then leaves
 * the page; under it everyone gets Welcome back, signed in or not. `reveal: false` shows only the still first screen (behind the login sheets). */
export default function HomePage({ reveal = true }: { reveal?: boolean }) {
	if (!reveal) return <HomeHero reveal={false} />;

	return (
		<>
			<HomeHero />
			{/* Who is signed in is read per request; the hero above is static and covers the wait. */}
			<Suspense fallback={<div className="h-[83.8rem] shrink-0 bg-sprite-green" />}>
				<HomeBelow />
			</Suspense>
		</>
	);
}
