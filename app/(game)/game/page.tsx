import type { Metadata } from "next";
import { Suspense } from "react";

import FreshTap from "@/app/components/FreshTap/FreshTap";
import { getGuestLobby } from "@/app/lib/server/queries";
import Text from "@/app/ui/Text";

export const metadata: Metadata = { title: "Fresh Tap | Sprite" };

const Message = ({ children }: { children: string }) => (
	<div className="flex flex-1 items-center justify-center">
		<Text className="font-aktiv text-[1.6rem] font-bold text-navy">{children}</Text>
	</div>
);

async function GuestGameLoader() {
	const lobby = await getGuestLobby();
	if (!lobby) return <Message>The game is taking a break. Please try again in a minute.</Message>;
	return <FreshTap lobby={lobby} guest />;
}

/** Fresh Tap without logging in: the full game on a guest pass. Runs earn no points and stay off the leaderboard. */
export default function GuestGamePage() {
	return (
		<Suspense fallback={<Message>Loading…</Message>}>
			<GuestGameLoader />
		</Suspense>
	);
}
