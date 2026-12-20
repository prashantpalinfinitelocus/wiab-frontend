import type { Metadata } from "next";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import PartnerFrame from "@/app/components/PartnerFrame/PartnerFrame";

export const metadata: Metadata = { title: "Joke in a Bottle | Sprite" };

/**
 * Sprite Joke in a Bottle, inside What's in a Bottle (POC): the whole JIAB site runs in a framed card on the inner
 * pages' frost backdrop, with room on every side, so the address bar never leaves this site. The frame opens /go/jiab,
 * which signs the player in to JIAB with a single-use token (or opens JIAB's home page when they are logged out here).
 * The card's thicker white bottom edge keeps JIAB's own bottom nav clear of its rounded corners.
 * The card sits above the fizz bubbles (z-[2]) so they never take a tap meant for JIAB.
 */
export default function JiabPage() {
	return (
		<FrostPage className="h-full px-[1.2rem] pt-[9.6rem] pb-[8.8rem]">
			<div className="relative z-[3] min-h-0 flex-1 overflow-hidden rounded-[2.4rem] border-[0.3rem] border-b-[1rem] border-white bg-white shadow-[0_0.8rem_2.4rem_rgba(0,64,26,0.28)]">
				{/* JIAB's own legal line (17 CSS px under its bottom nav, plus 4 px its wrapped text spills over) is cropped: it wraps here, and the
				    same line already shows under our nav. Measured in px because it is JIAB's layout, not ours. */}
				<PartnerFrame src="/go/jiab" title="Sprite Joke in a Bottle" className="absolute inset-x-0 top-0 h-[calc(100%+21px)] flex-none" />
			</div>
		</FrostPage>
	);
}
