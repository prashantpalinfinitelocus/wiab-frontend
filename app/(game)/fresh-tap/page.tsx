import type { Metadata } from "next";
import { Suspense } from "react";

import FreshTap from "@/app/components/FreshTap/FreshTap";
import FreshTapHeader from "@/app/components/FreshTapHeader/FreshTapHeader";
import FreshTapLobby from "@/app/components/FreshTapLobby/FreshTapLobby";
import { getLobby } from "@/app/lib/server/queries";
import Text from "@/app/ui/Text";

export const metadata: Metadata = { title: "Fresh Tap | Sprite" };

async function FreshTapLoader() {
	const lobby = await getLobby();
	// Signed out: the lobby with a log-in button, not a redirect. The browser's router would keep a
	// redirect for this URL and replay it after login, sending the player back to the login sheet.
	if (!lobby)
		return (
			<div className="relative flex min-h-dvh flex-1 flex-col">
				<FreshTapHeader signedIn={false} />
				<FreshTapLobby bestToday={0} loginHref="/login?next=/fresh-tap" />
			</div>
		);
	return <FreshTap lobby={lobby} />;
}

/** Fresh Tap: the server-driven bubble game. Logged-out players see the lobby with a log-in button. */
export default function FreshTapPage() {
	return (
		<Suspense
			fallback={
				<div className="flex flex-1 items-center justify-center">
					<Text className="font-aktiv text-[1.6rem] font-bold text-navy">Loading…</Text>
				</div>
			}
		>
			<FreshTapLoader />
		</Suspense>
	);
}
