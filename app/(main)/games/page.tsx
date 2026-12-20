import type { Metadata } from "next";

import SpacePage from "@/app/components/SpacePage/SpacePage";
import { gamesSpace } from "@/app/lib/spaces";

export const metadata: Metadata = { title: "Games | Sprite" };

/** All games (Figma 2566:9755): Fresh Tap and what's coming. */
export default function GamesPage() {
	return <SpacePage space={gamesSpace} />;
}
