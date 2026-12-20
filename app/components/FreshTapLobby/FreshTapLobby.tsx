import Image from "next/image";
import Link from "next/link";

import { cn } from "@/app/lib/utils";
import { formatScore } from "@/app/lib/freshTap";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const titleFresh = asset("/game/title-fresh.png");
const titleSparkles = asset("/game/title-sparkles.png");
const titleTap = asset("/game/title-tap.png");

const steps = [
	{ n: "1", title: "FLOAT", body: "Sticker bubbles float up with speed.", tilt: "-rotate-[5deg] mt-[1.2rem]" },
	{ n: "2", title: "TAP", body: "Pop only what the rule card names. Leave the rest.", tilt: "z-10 -mx-[0.6rem]", hero: true },
	{ n: "3", title: "DON'T SLIP", body: "Wrong taps and misses melt your 3 ice cubes.", tilt: "rotate-[5deg] mt-[2.2rem]" },
];

const startClassName =
	"flex h-[5.8rem] w-full items-center justify-center rounded-[2.9rem] bg-green font-aktiv text-[1.8rem] font-black tracking-[0.02em] text-white shadow-[0_0.6rem_0_#0b7a37] transition active:translate-y-[0.3rem] active:shadow-[0_0.3rem_0_#0b7a37] disabled:opacity-70";

type FreshTapLobbyProps = {
	bestToday: number;
	/** Signed out: the start button is a link to log in, which comes back here. */
	loginHref?: string;
	onStart?: () => void;
	/** Opens the full rules. */
	onHowTo?: () => void;
	starting?: boolean;
	error?: string;
	className?: string;
};

/** 01 · Lobby (Figma 2646:118392): FRESH tap title, three how-to cards, TAP TO START, best score. */
const FreshTapLobby = ({ bestToday, loginHref, onStart, onHowTo, starting, error, className }: FreshTapLobbyProps) => (
	<section className={cn("relative flex flex-1 flex-col items-center", className)}>
		<Heading Tag="h1" className="sr-only">
			Fresh Tap
		</Heading>
		<div aria-hidden className="relative mt-[4.6rem] h-[18rem] w-[39.3rem]">
			<Image src={titleFresh} alt="" className="absolute top-0 left-0 w-[39.3rem]" sizes="393px" priority />
			<Image src={titleTap} alt="" className="absolute top-[1.5rem] left-0 w-[39.3rem]" sizes="393px" priority />
			<Image src={titleSparkles} alt="" className="absolute top-[-0.4rem] left-[5rem] w-[37.1rem]" sizes="371px" />
		</div>

		<ol className="mt-[5.6rem] flex items-start px-[2rem]">
			{steps.map((s) => (
				<li
					key={s.n}
					className={cn(
						"flex w-[12.5rem] flex-col items-center gap-[0.6rem] rounded-[2rem] px-[1rem] pt-[1.4rem] pb-[1.8rem] text-center shadow-[0_0.8rem_2rem_rgba(11,59,140,0.18)]",
						s.hero ? "w-[11.1rem] bg-rule-strip text-white" : "bg-white/85 text-green-deep",
						s.tilt,
					)}
				>
					<Text Tag="span" className={cn("font-aktiv text-[5rem] leading-none font-black italic", s.hero ? "text-white/80" : "text-green")}>
						{s.n}
					</Text>
					<Text Tag="span" className={cn("font-aktiv text-[1.6rem] leading-[1.8rem] font-black", s.hero ? "text-white" : "text-green")}>
						{s.title}
					</Text>
					<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.5rem] font-medium">
						{s.body}
					</Text>
				</li>
			))}
		</ol>

		<div className="mt-auto flex w-full flex-col items-center gap-[1.6rem] px-[2.4rem] pb-[4rem]">
			{error && (
				<p role="alert" className="text-center font-aktiv text-[1.3rem] font-bold text-game-red">
					{error}
				</p>
			)}
			{loginHref ? (
				<Link href={loginHref} className={startClassName}>
					LOG IN TO PLAY
				</Link>
			) : (
				<button type="button" onClick={onStart} disabled={starting} className={startClassName}>
					{starting ? "GETTING READY…" : "TAP TO START"}
				</button>
			)}
			{onHowTo && (
				<button type="button" onClick={onHowTo} className="font-aktiv text-[1.5rem] font-black text-green underline underline-offset-[0.4rem]">
					HOW TO PLAY
				</button>
			)}
			{!loginHref && <Text className="font-aktiv text-[1.4rem] font-bold text-navy">Best Score: {formatScore(bestToday)}</Text>}
		</div>
	</section>
);

export default FreshTapLobby;
