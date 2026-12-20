import Image from "next/image";
import Link from "next/link";

import type { Award } from "@/app/lib/api-types";
import { rewardArt } from "@/app/lib/rewards";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";

const statusCopy: Record<Award["status"], { badge: string; cta: string; tone: string }> = {
	open: { badge: "Claim within 72 hrs", cta: "Claim", tone: "bg-sprite-yellow text-sprite-ink" },
	claimed: { badge: "Claimed", cta: "View", tone: "bg-sprite-lime/40 text-sprite-ink" },
	forfeited: { badge: "Forfeited", cta: "Details", tone: "bg-live-red/12 text-live-red" },
};

/** Prizes the player won on the leaderboard, each opening its claim page (Figma 05 Claim entry). Hidden with none. */
const MyPrizes = ({ awards, className }: { awards: Award[]; className?: string }) => {
	if (awards.length === 0) return null;
	return (
		<div className={cn("flex flex-col gap-[0.8rem] rounded-[2rem] bg-white px-[1.6rem] py-[1.2rem] shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]", className)}>
			<Heading Tag="h2" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-black text-profile-ink uppercase italic">
				Your prizes
			</Heading>
			{awards.map((a) => {
				const s = statusCopy[a.status];
				const art = rewardArt(a.kind);
				return (
					<Link key={a.id} href={`/claim?award=${a.id}`} className="flex items-center gap-[1.2rem] border-t border-profile-ink/10 py-[1rem] first-of-type:border-t-0">
						<Image src={art} alt="" style={{ width: `${(art.width / 30) * 0.8}rem` }} className="h-auto shrink-0" />
						<span className="flex min-w-0 flex-1 flex-col gap-[0.4rem]">
							<Text Tag="span" className="font-aktiv text-[1.4rem] leading-[1.8rem] font-bold text-profile-ink">
								{a.title}
							</Text>
							<Text Tag="span" className={cn("self-start rounded-full px-[0.8rem] py-[0.2rem] font-aktiv text-[1rem] font-bold", s.tone)}>
								{s.badge}
							</Text>
						</span>
						<Text
							Tag="span"
							className={cn(
								"flex h-[3.6rem] w-[8.8rem] shrink-0 items-center justify-center rounded-full font-aktiv text-[1.2rem] font-black uppercase",
								a.status === "open" ? "bg-profile-green text-white" : "border border-profile-green text-profile-green",
							)}
						>
							{s.cta}
						</Text>
					</Link>
				);
			})}
		</div>
	);
};

export default MyPrizes;
