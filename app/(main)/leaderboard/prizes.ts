import type { LeaderboardPrize } from "@/app/components/LeaderboardSection/LeaderboardSection";
import type { LeaderboardPeriod } from "@/app/lib/api-types";
import { asset } from "@/app/lib/assets";

const prizeMeet = asset("/leaderboard/prize-meet.png");
const prizePass = asset("/leaderboard/prize-pass.png");
const prizeSpotify = asset("/leaderboard/prize-spotify.png");

/** Prize art per rank (Figma 04b Leaderboard flow, LB3/LB5/LB6). The API sends no prize data, so this is the front
 * end's copy of the reward table: edit it here when the rewards change. */
type PrizeTier = LeaderboardPrize & { upToRank: number };

const tiers: PrizeTier[] = [
	{ upToRank: 1, art: prizePass, name: "Lollapalooza India 2-day pass" },
	{ upToRank: 2, art: prizeMeet, name: "Meet & greet with Sharvari" },
	{ upToRank: 5, art: prizeSpotify, name: "Spotify subscription" },
];

/** Whether each board's rewards have dropped. Before that, every row shows the empty ticket (Figma LB0). */
const rewardsDropped: Record<LeaderboardPeriod, boolean> = { daily: true, weekly: true, monthly: true };

/** The prize for a rank on the period's board, or undefined for the empty "no reward yet" ticket. */
export function prizeFor(period: LeaderboardPeriod, rank: number): LeaderboardPrize | undefined {
	if (!rewardsDropped[period]) return undefined;
	const tier = tiers.find((t) => rank <= t.upToRank);
	return tier && { art: tier.art, name: tier.name };
}
