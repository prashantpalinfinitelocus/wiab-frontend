import Image from "next/image";

import type { LeaderboardPeriod } from "@/app/lib/api-types";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const wildFlower = asset("/leaderboard/sticker-wild-flower.png");

type LeaderboardRunCardProps = {
	period: LeaderboardPeriod;
	rank: number;
	runScore: number;
	className?: string;
};

const rankWhen: Record<LeaderboardPeriod, string> = { daily: "today", weekly: "this week", monthly: "this month" };

/** "You're on the board" card, shown after a Fresh Tap run, in the leaderboard's green and Sprite® yellow. */
const LeaderboardRunCard = ({ period, rank, runScore, className }: LeaderboardRunCardProps) => {
	return (
		<section
			className={cn(
				"relative flex flex-col gap-[1.2rem] rounded-[2.8rem] bg-sprite-green p-[2.2rem] shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]",
				className,
			)}
		>
			<Heading
				Tag="h2"
				className="font-aktiv font-black text-[2.4rem] leading-[2.8rem] whitespace-nowrap text-white italic"
			>
				YOU&apos;RE ON THE BOARD
			</Heading>
			<div className="flex items-center gap-[1.2rem] whitespace-nowrap">
				<Text className="font-aktiv font-black text-[4.4rem] leading-[6.8rem] text-sprite-yellow italic">
					#{rank}
				</Text>
				<div className="flex flex-col gap-[0.2rem]">
					<Text className="font-aktiv font-medium text-[1.2rem] leading-[1.6rem] text-white">
						Your rank {rankWhen[period]}
					</Text>
					<Text className="font-aktiv font-bold text-[1.2rem] leading-[1.6rem] text-sprite-yellow">
						Score this run: {runScore.toLocaleString("en-IN")}
					</Text>
				</div>
			</div>
			<Image
				src={wildFlower}
				alt=""
				className="pointer-events-none absolute right-[1.2rem] bottom-[1.2rem] h-[6.4rem] w-auto object-contain"
			/>
		</section>
	);
};

export default LeaderboardRunCard;
