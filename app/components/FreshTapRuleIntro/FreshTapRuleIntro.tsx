import Image from "next/image";

import type { Card } from "@/app/lib/api-types";
import { LANES, STICKERS, cardIcon, cardTitle, cardWhat, modExplains, modTags } from "@/app/lib/freshTap";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const burstRays = asset("/game/burst-rays.png");

type FreshTapRuleIntroProps = {
	card: Card;
	/** Card number, 1-based, and the set's size. */
	count: [number, number];
	/** Ms until the board unfreezes: drives the "New rule in 3…" countdown. */
	leftMs: number;
	/** The board is live: the intro dissolves away (Figma: dissolve, 0.3 s, ease out). */
	leaving?: boolean;
	className?: string;
};

/** Where the decorative sticker bubbles drift around the ring (Figma 03 · New rule). */
const DRIFTERS = [
	{ className: "top-[22%] left-[6%] size-[4.4rem]", delay: "0s" },
	{ className: "top-[16%] right-[8%] size-[4rem]", delay: "0.6s" },
	{ className: "top-[44%] right-[5%] size-[4.6rem]", delay: "1.1s" },
] as const;

const RING = 628; // 2πr for r = 100

/**
 * 03 · New rule (Figma 2646:119412). Shows while the board is frozen for a card: the rule, its modifiers, what to
 * tap and what to leave, with a ring counting the pause down (mechanics RC-1). The first lane card of a run
 * explains lanes instead: the lane lines light up and a demo bubble rises in the named lane (RC-3).
 */
const FreshTapRuleIntro = ({ card, count, leftMs, leaving, className }: FreshTapRuleIntroProps) => {
	const pause = (card.play_ms - card.show_ms) / 1000;
	const tags = modTags(card);
	const lane = card.lanes?.[0] ?? 0;
	const secs = Math.max(1, Math.ceil(leftMs / 1000));
	const chip = card.tutorial ? `HOW LANES WORK IN ${secs}…` : card.kind === "bonus" ? `BONUS ROUND IN ${secs}…` : `NEW RULE IN ${secs}…`;
	return (
		<div
			role="status"
			aria-live="assertive"
			className={cn(
				"pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-white/55 px-[2rem] backdrop-blur-[0.6rem]",
				leaving ? "animate-[game-dissolve_0.3s_ease-out_forwards]" : "animate-[game-fade-in_0.25s_ease-out_both]",
				className,
			)}
		>
			{!card.tutorial && (
				<>
					<Image
						src={burstRays}
						alt=""
						aria-hidden
						sizes="420px"
						className="pointer-events-none absolute top-1/2 left-1/2 w-[42rem] max-w-none -translate-x-1/2 -translate-y-[62%] animate-[game-spin_24s_linear_infinite] opacity-60"
					/>
					{DRIFTERS.map((d, i) => {
						const s = card.leave[i];
						return s ? (
							<Image
								key={d.className}
								src={STICKERS[s].bubble}
								alt=""
								aria-hidden
								sizes="46px"
								style={{ animationDelay: d.delay }}
								className={cn("absolute animate-[game-drift_3.2s_ease-in-out_infinite] opacity-75", d.className)}
							/>
						) : null;
					})}
				</>
			)}
			<Text
				key={secs}
				aria-label={`${chip.replace("…", "")}, card ${count[0]} of ${count[1]}`}
				className="relative animate-[game-chip-in_0.3s_ease-out_both] rounded-full bg-yellow px-[1.4rem] py-[0.5rem] font-aktiv text-[1.2rem] font-black tracking-[0.06em] text-green-ink shadow-[0_0.4rem_1.2rem_rgba(180,130,0,0.3)]"
			>
				● {chip}
			</Text>

			{card.tutorial ? (
				<div aria-hidden className="relative mt-[2rem] grid h-[16rem] w-[20rem] grid-cols-4 overflow-hidden rounded-[1.6rem] border-[0.2rem] border-white bg-game-sky/40">
					{Array.from({ length: LANES }, (_, i) => (
						<div key={i} className={cn("border-white/70 not-last:border-r-[0.2rem] not-last:border-dashed", card.lanes?.includes(i) && "bg-yellow/40")} />
					))}
					<Image
						src={STICKERS.sun.bubble}
						alt=""
						style={{ left: `${(lane + 0.5) * 25}%` }}
						className="absolute top-[4rem] size-[3.6rem] -translate-x-1/2 animate-[game-demo-rise_2s_ease-out_both]"
						sizes="36px"
					/>
					<span style={{ left: `${(lane + 0.5) * 25}%` }} className="absolute top-[6.4rem] animate-[game-pop_0.6s_ease-in_2.2s_both] text-[3rem]">
						👆
					</span>
				</div>
			) : (
				<div className="relative mt-[2rem] size-[16rem] animate-[game-ring-in_0.45s_cubic-bezier(0.3,1.4,0.5,1)_both]">
					<svg viewBox="0 0 220 220" className="absolute inset-0 -rotate-90" aria-hidden>
						<circle cx="110" cy="110" r="100" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="12" />
						<circle
							cx="110"
							cy="110"
							r="100"
							fill="none"
							stroke="currentColor"
							strokeWidth="12"
							strokeLinecap="round"
							strokeDasharray={RING}
							style={{ animation: `game-ring ${pause}s linear forwards` }}
							className={card.kind === "bonus" ? "text-yellow" : "text-green"}
						/>
					</svg>
					<Image src={STICKERS[cardIcon(card)].bubble} alt="" className="absolute inset-[2.4rem] size-[11.2rem]" sizes="112px" priority />
				</div>
			)}

			<div
				className={cn(
					"relative mt-[2.4rem] -mx-[3rem] w-[calc(100%+6rem)] -rotate-3 animate-[game-ribbon-in_0.5s_cubic-bezier(0.2,0.9,0.3,1)_0.1s_both] py-[1rem] shadow-[0_0.8rem_2rem_rgba(11,122,55,0.35)]",
					card.kind === "bonus" ? "bg-game-bonus" : "bg-rule-strip",
				)}
			>
				<Text className="text-center font-aktiv text-[3.4rem] leading-[3.8rem] font-black text-white italic drop-shadow-[0_0.3rem_0_rgba(8,80,38,0.35)]">
					{cardTitle(card)}
				</Text>
			</div>
			{tags && <Text className="relative mt-[1rem] text-center font-aktiv text-[1.5rem] font-black text-game-red">{tags}</Text>}
			{modExplains(card).map((line) => (
				<Text key={line} className="relative mt-[0.4rem] max-w-[32rem] text-center font-aktiv text-[1.3rem] leading-[1.7rem] font-medium text-navy">
					{line}
				</Text>
			))}
			<Text className="relative mt-[1.2rem] text-center font-aktiv text-[1.5rem] font-bold text-navy">
				<span className="mr-[0.6rem] rounded-full bg-green px-[0.8rem] py-[0.2rem] text-[1.2rem] font-black text-white">TAP</span>
				{card.tutorial ? "Anything in the glowing lane. " : ""}
				{cardWhat(card, (card.end_ms - card.play_ms) / 1000)}
			</Text>
			{card.leave.length > 0 && (
				<div className="relative mt-[1.4rem] flex items-center gap-[0.6rem] rounded-[1.6rem] bg-white/80 px-[1.2rem] py-[0.8rem]">
					<Text Tag="span" className="font-aktiv text-[1.2rem] font-black text-game-red">
						LEAVE
					</Text>
					{card.leave.map((s) => (
						<Image key={s} src={STICKERS[s].bubble} alt={STICKERS[s].name} className="size-[3.2rem]" sizes="32px" />
					))}
				</div>
			)}
		</div>
	);
};

export default FreshTapRuleIntro;
