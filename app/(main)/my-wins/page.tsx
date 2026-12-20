import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import MyPrizes from "@/app/components/MyPrizes/MyPrizes";
import MyWinsContent, { type DailyTask, type Reward } from "@/app/components/MyWinsContent/MyWinsContent";
import ReferralNotice from "@/app/components/ReferralNotice/ReferralNotice";
import type { Lobby, Referrals } from "@/app/lib/api-types";
import { getAwards, getLobby, getReferrals, getWins } from "@/app/lib/server/queries";
import { asset } from "@/app/lib/assets";

const iconGamepad = asset("/my-wins2/ic-gamepad.svg");
const iconUser = asset("/my-wins2/ic-user.svg");
const rewardLolla = asset("/my-wins2/reward-lolla.png");
const rewardSpotify = asset("/my-wins2/reward-spotify.png");
const iconMeet = asset("/pages/ic-meet.png");

export const metadata: Metadata = { title: "My wins | Sprite" };

/** Points that fill one bottle. */
const BOTTLE = 100;

// TODO: the API's reward tiers and claims don't match these yet; a reward shows as unlocked by points only.
const rewards: Reward[] = [
	{ name: "Spotify subscription", points: 10, icon: rewardSpotify },
	{ name: "Lollapalooza tickets", points: 50, icon: rewardLolla },
	{ name: "Meet n Greet", points: 100, icon: iconMeet },
];

/** Daily tasks (Figma 3762:336499) the API can back: Fresh Tap runs left today and invites left today. "Come back every
 * day" needs a visit streak the API doesn't keep, so it isn't shown. */
const tasksFor = (lobby: Lobby | null, referrals: Referrals | null): DailyTask[] => [
	{
		id: "fresh-tap",
		title: "Play Fresh Tap",
		body: "Earn Chill Points by playing mini games daily",
		icon: iconGamepad,
		cta: "Play",
		href: "/fresh-tap",
		todo: lobby ? lobby.runs_today < lobby.runs_per_day : true,
	},
	{
		id: "invite",
		title: "Invite a friend",
		body: `+${referrals?.reward_points ?? 10} Chill Points per friend who joins`,
		icon: iconUser,
		cta: "Invite",
		href: "/my-wins/profile?open=invite",
		todo: referrals ? referrals.left_today === referrals.daily_limit : true,
	},
];

const content = (points: number, tasks: DailyTask[], prizes?: ReactNode) => (
	<MyWinsContent points={points} bottle={BOTTLE} rewards={rewards} tasks={tasks} prizes={prizes} />
);

/** Points come from the API; signed out shows the empty bottle. A friend who joined with the player's code since
 * their last visit shows the referral notice. */
export default function MyWinsPage() {
	return (
		<Suspense fallback={content(0, tasksFor(null, null))}>
			<MyWins />
		</Suspense>
	);
}

async function MyWins() {
	const [wins, referrals, lobby, awards] = await Promise.all([getWins(), getReferrals(), getLobby().catch(() => null), getAwards().catch(() => null)]);
	return (
		<>
			{content(wins?.points ?? 0, tasksFor(lobby, referrals), <MyPrizes awards={awards?.awards ?? []} />)}
			{referrals && referrals.unseen_accepted > 0 && (
				<ReferralNotice count={referrals.unseen_accepted} rewardPoints={referrals.reward_points} />
			)}
		</>
	);
}
