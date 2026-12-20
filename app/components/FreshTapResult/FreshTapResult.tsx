"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { GameResult, GameState } from "@/app/lib/api-types";
import { formatScore } from "@/app/lib/freshTap";
import { type TakeStep, playBuffer, renderTake, toWav } from "@/app/lib/freshTapAudio";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import CrownCoin from "@/app/components/CrownCoin/CrownCoin";
import Icon from "@/app/ui/Icon";
import { asset } from "@/app/lib/assets";

const burstRays = asset("/game/burst-rays.png");
const iceLeft = asset("/game/ice-left.webp");
const iceMid = asset("/game/ice-mid.webp");
const iceRight = asset("/game/ice-right.webp");
const noteIce = asset("/game/note-ice.webp");
const ribbon = asset("/game/ribbon-nice-run.webp");
const ruleStrip = asset("/game/rule-strip.webp");
const confettiFlower = asset("/game/confetti-flower.webp");
const confettiLemon = asset("/game/confetti-lemon.webp");
const stickerSun = asset("/game/sticker-sun.png");

type FreshTapResultProps = {
	result: GameResult;
	endReason?: GameState["end_reason"];
	/** What the player played, in order: the soundtrack is all of it on the run's music. */
	take: TakeStep[];
	onPlayAgain: () => void;
	starting: boolean;
	error?: string;
	className?: string;
};

/** A beat after the score lands, so the tune does not talk over the finish sound. */
const AUTOPLAY_DELAY_MS = 900;

/** 09 · Result (Figma 3013:8225): ice cubes over the burst, the RUN OVER chip on the "Nice run." ribbon (Refraktiv,
 * a render), the score against today's best, the points and best streak, the player's own tune (mechanics ER-3), today's
 * rank, PLAY AGAIN and EXIT. Points shown are the ones the server awarded. */
const FreshTapResult = ({ result, endReason, take, onPlayAgain, starting, error, className }: FreshTapResultProps) => {
	const done = endReason === "time_up";
	const [playing, setPlaying] = useState(false);
	const [at, setAt] = useState(-1);
	/** The tune renders once, from the moment the result opens; play, download and share all reuse it. */
	const rendered = useRef<ReturnType<typeof renderTake> | null>(null);
	/** Bumped by every play and stop, so a play still waiting on the render can't start after a stop. */
	const request = useRef(0);
	const stop = useRef<(() => void) | null>(null);
	const timers = useRef<number[]>([]);
	/** Every right tap, wrong tap and melted cube is one beat of the soundtrack. */
	const steps = take.length;

	const halt = () => {
		request.current++;
		stop.current?.();
		stop.current = null;
		timers.current.forEach(clearTimeout);
		timers.current = [];
		setPlaying(false);
		setAt(-1);
	};

	const getTake = () => (rendered.current ??= renderTake(take));

	const play = async () => {
		if (playing || stop.current) return halt();
		const mine = ++request.current;
		setPlaying(true); // the button answers the tap at once
		const r = await getTake();
		if (mine !== request.current) return;
		if (!r) return setPlaying(false);
		stop.current = playBuffer(r.buffer, halt);
		timers.current = r.times.map((s, i) => window.setTimeout(() => setAt(i), s * 1000));
	};

	// The tune plays once by itself when the result opens (mechanics ER-3); it lives only on this screen, and
	// Play again starts a new one.
	useEffect(() => {
		void getTake();
		const timer = window.setTimeout(() => void play(), AUTOPLAY_DELAY_MS);
		return () => {
			clearTimeout(timer);
			halt();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the result opens
	}, []);

	const file = async () => {
		const r = await getTake();
		return r ? new File([toWav(r.buffer)], "fresh-tap-tune.wav", { type: "audio/wav" }) : null;
	};

	const download = async () => {
		const f = await file();
		if (!f) return;
		const a = document.createElement("a");
		a.href = URL.createObjectURL(f);
		a.download = f.name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 2000);
	};

	const share = async () => {
		const f = await file();
		if (!f) return;
		const data = { files: [f], title: "My Fresh Tap tune", text: `I scored ${formatScore(result.score)} on Sprite Fresh Tap.` };
		if (navigator.canShare?.(data)) await navigator.share(data).catch(() => {});
		else void download();
	};

	const newBest = result.score > 0 && result.score >= result.best_today;
	const towardBest = result.best_today > 0 ? Math.min(1, result.score / result.best_today) : 0;
	/** Where the old best sits on a beaten bar (Figma "old best marker"). */
	const oldBestAt = newBest && result.score > 0 ? result.best_today / result.score : 0;
	const progress = steps > 0 && at >= 0 ? (at + 1) / steps : 0;
	const ranked = result.score > 0 && result.daily_rank > 0;
	const roundButton = "flex size-[4.4rem] items-center justify-center rounded-full text-green-ink";

	return (
		<section className={cn("relative flex flex-1 flex-col items-center overflow-x-clip px-[2rem] pb-[2.4rem]", className)}>
			<Image src={burstRays} alt="" aria-hidden className="pointer-events-none absolute -top-[16rem] w-[72rem] max-w-none animate-[game-spin_30s_linear_infinite] opacity-70" sizes="720px" />

			{/* The art over the burst, placed as in Figma 13 (frame y − 127, the header band): three ice cubes, the
			confetti, the "Nice run." ribbon and its RUN OVER chip. It sits over the header's band, under the menu.
			On phones shorter than the Figma frame it shrinks so PLAY AGAIN and EXIT still fit. */}
			<div className="relative z-[31] h-[20.1rem] w-[39.3rem] shrink-0 [@media(max-height:800px)]:h-[15.6rem]">
				<div aria-hidden className="pointer-events-none absolute inset-0 origin-top [@media(max-height:800px)]:scale-[0.78]">
					<div>
						<Image src={iceLeft} alt="" className="absolute top-[0.25rem] left-[1.65rem] h-auto w-[15rem]" />
						<Image src={iceRight} alt="" className="absolute top-[0.25rem] left-[22.55rem] h-auto w-[15rem]" />
						<Image src={iceMid} alt="" priority className="absolute -top-[3.5rem] left-[11.6rem] h-auto w-[16rem]" />
						<Image src={confettiFlower} alt="" className="absolute -top-[1.4rem] left-[2.3rem] size-[3.3rem] -rotate-12" />
						<Image src={confettiLemon} alt="" className="absolute -top-[0.3rem] left-[33.4rem] size-[3.1rem] rotate-12" />
						<Image src={stickerSun} alt="" className="absolute top-[16rem] left-[4.7rem] size-[2.5rem]" />
						<Image src={iceMid} alt="" className="absolute top-[15.4rem] left-[32rem] size-[3.6rem] rotate-12" />
					</div>
				</div>
				<div className="absolute inset-0">
					<Heading Tag="h1" className="absolute top-[8.95rem] -left-[3.05rem] [@media(max-height:800px)]:top-[6.2rem]">
						<Image src={ribbon} alt="Nice run." priority className="h-auto w-[45.4rem] max-w-none" />
					</Heading>
					<Text
						Tag="span"
						className="absolute top-[10.9rem] left-[15rem] flex h-[3.1rem] [@media(max-height:800px)]:top-[8.15rem] w-[9.6rem] items-center justify-center rounded-full bg-yellow font-aktiv text-[1.2rem] font-black text-sprite-green"
					>
						{done ? "TIME UP" : "RUN OVER"}
					</Text>
				</div>
			</div>

			<Text
				aria-label="Score"
				className="relative z-[31] bg-linear-to-b from-score-top to-score-bottom bg-clip-text font-aktiv text-[8rem] leading-[10.4rem] font-black text-transparent tabular-nums [filter:drop-shadow(0.1rem_0.1rem_0_rgba(10,107,51,1))_drop-shadow(0.2rem_0.2rem_0_rgba(0,61,30,1))] [@media(max-height:800px)]:text-[6.4rem] [@media(max-height:800px)]:leading-[8rem]"
			>
				{formatScore(result.score)}
			</Text>
			<Text className="relative mt-[0.3rem] font-aktiv text-[1.2rem] leading-[1.5rem] font-black text-green-ink">SCORE</Text>
			<Text className="relative mt-[0.8rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-green-ink">
				Best today: {formatScore(result.best_today)}
			</Text>

			{/* Today's best: the bar fills toward it, and fills right up with NEW BEST and the old best marked when beaten. */}
			<div className="relative mt-[0.5rem] h-[2.1rem] w-full px-[1.6rem]">
				<div className="absolute inset-x-[1.6rem] top-[0.55rem] h-[1rem] overflow-hidden rounded-full bg-white">
					<span
						className="block h-full rounded-full bg-linear-to-r from-green-tab via-green to-game-best-end shadow-[inset_0_0.2rem_0.1rem_rgba(255,255,255,0.55)]"
						style={{ width: `${(newBest ? 1 : towardBest) * 100}%` }}
					/>
				</div>
				{newBest && oldBestAt > 0 && oldBestAt < 1 && (
					<span aria-hidden className="absolute top-[0.25rem] h-[1.6rem] w-[0.2rem] rounded-full bg-white" style={{ left: `calc(1.6rem + (100% - 3.2rem) * ${oldBestAt})` }} />
				)}
				{newBest && (
					<Text
						Tag="span"
						className="absolute top-0 right-[0.6rem] flex h-[2.1rem] items-center rounded-full bg-yellow px-[0.8rem] font-aktiv text-[1rem] font-black text-green-ink"
					>
						NEW BEST
					</Text>
				)}
			</div>

			<div className="relative mt-[1.6rem] flex h-[4.4rem] items-center gap-[1.6rem] rounded-full border-[0.12rem] border-white/80 bg-linear-to-br from-white/70 to-white/35 px-[1.8rem] shadow-[0_1rem_2.4rem_rgba(10,79,181,0.14)] backdrop-blur-[2rem]">
				<span className="flex items-center gap-[0.6rem]">
					<CrownCoin />
					<Text Tag="span" className="font-aktiv text-[1.4rem] font-bold text-game-copy">
						+{result.points_awarded} CHILLPTS
					</Text>
				</span>
				<span aria-hidden className="h-[2rem] w-px bg-navy/40" />
				<Text Tag="span" className="font-aktiv text-[1.4rem] font-black text-game-copy">
					STREAK ×{result.best_streak}
				</Text>
			</div>

			<div className="relative mt-[0.9rem] flex w-full flex-col gap-[1.2rem] [@media(max-height:800px)]:gap-[0.8rem]">
				{/* Your soundtrack (Figma mini player): the run's own music with everything the player tapped on it. */}
				<div className="flex h-[8.4rem] items-center gap-[1.2rem] rounded-[2.2rem] border-[0.12rem] border-white/80 bg-linear-to-br from-white to-game-panel px-[1.4rem] shadow-[0_1rem_2.4rem_rgba(10,79,181,0.14)] [@media(max-height:800px)]:h-[7.2rem]">
					<span className="relative flex size-[5.6rem] shrink-0 items-center justify-center overflow-hidden rounded-[1.2rem] [@media(max-height:800px)]:size-[4.8rem]">
						<Image src={ruleStrip} alt="" fill sizes="5.6rem" className="object-cover" />
						<Image src={noteIce} alt="" className="relative h-auto w-[3rem]" />
					</span>
					<div className="flex min-w-0 flex-1 flex-col">
						<Text Tag="span" className="font-aktiv text-[1rem] leading-[1.3rem] font-black text-green-ink">
							YOUR SOUNDTRACK
						</Text>
						<Text Tag="span" className="truncate font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-game-copy">
							{steps ? `${steps} beat${steps === 1 ? "" : "s"}, all yours` : "Tap along next run to make one"}
						</Text>
						<span aria-hidden className="mt-[1rem] h-[0.3rem] overflow-hidden rounded-full bg-navy/20">
							<span className="block h-full rounded-full bg-green transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
						</span>
					</div>
					{steps > 0 && (
						<div className="-mr-[0.4rem] flex items-center">
							<button type="button" onClick={() => void download()} aria-label="Download your soundtrack" className={roundButton}>
								<svg viewBox="0 0 24 24" fill="none" aria-hidden className="size-[2.2rem]">
									<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
									<path d="M12 7v9m0 0-3.5-3.5M12 16l3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							</button>
							<button type="button" onClick={() => void share()} aria-label="Share your soundtrack" className={roundButton}>
								<Icon name="share" className="size-[2.2rem]" />
							</button>
							<button
								type="button"
								onClick={() => void play()}
								aria-label={playing ? "Stop" : "Play your soundtrack"}
								className="flex size-[4rem] items-center justify-center rounded-full bg-green text-white"
							>
								{playing ? (
									<span aria-hidden className="size-[1.2rem] rounded-[0.2rem] bg-white" />
								) : (
									<span aria-hidden className="ml-[0.3rem] size-0 border-y-[0.8rem] border-l-[1.3rem] border-y-transparent border-l-white" />
								)}
							</button>
						</div>
					)}
				</div>

				<div className="flex h-[7.3rem] items-center gap-[1.2rem] rounded-[2.2rem] border-[0.12rem] border-white/80 bg-linear-to-b from-white/95 to-game-card/80 px-[1.6rem] shadow-[0_1rem_2.2rem_rgba(10,79,181,0.16)] [@media(max-height:800px)]:h-[6.2rem]">
					<span className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-yellow text-green-ink">
						<Icon name="trophy" className="size-[2rem]" />
					</span>
					<div className="flex min-w-0 flex-1 flex-col">
						<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2rem] font-black text-green-ink">
							{ranked ? `You’re #${result.daily_rank} today` : "Not on the board yet"}
						</Text>
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-game-copy">
							{ranked ? "On today’s leaderboard" : "Score to get on the board"}
						</Text>
					</div>
					<Link href="/leaderboard" className="shrink-0 font-aktiv text-[1.2rem] font-bold text-game-title underline underline-offset-[0.3rem]">
						View leaderboard
					</Link>
				</div>
			</div>

			{result.under_review && (
				<Text className="relative mt-[0.8rem] text-center font-aktiv text-[1.2rem] font-medium text-game-red">
					This run is being checked before it counts on the leaderboard.
				</Text>
			)}

			<div className="relative mt-[0.9rem] flex w-full flex-col items-center gap-[0.8rem]">
				{error && (
					<p role="alert" className="text-center font-aktiv text-[1.3rem] font-bold text-game-red">
						{error}
					</p>
				)}
				<button
					type="button"
					onClick={() => {
						halt();
						onPlayAgain();
					}}
					disabled={starting}
					className="h-[5.6rem] w-full shrink-0 rounded-full border-[0.15rem] border-white bg-green font-aktiv text-[1.8rem] font-black text-white shadow-[0_0.3rem_0_#fff,0_0.8rem_1.8rem_rgba(11,94,43,0.25)] active:translate-y-[0.2rem] disabled:opacity-70"
				>
					{starting ? "GETTING READY…" : "PLAY AGAIN"}
				</button>
				<Link href="/" className="px-[1.6rem] py-[1.2rem] font-aktiv text-[1.8rem] leading-[2.3rem] font-black text-game-title underline decoration-[0.2rem] underline-offset-[0.5rem]">
					EXIT
				</Link>
			</div>
		</section>
	);
};

export default FreshTapResult;
