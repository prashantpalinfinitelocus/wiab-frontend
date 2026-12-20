"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import type { Bubble, Card } from "@/app/lib/api-types";
import { BOARD_ASPECT, LANES, type LineTravel, STICKERS, bubbleRem, cardIcon, cardTitle, formatScore, lineY, modOf, modTags, posAt } from "@/app/lib/freshTap";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const ruleStrip = asset("/game/rule-strip.webp");

/** A short message floating up from a spot on the board (shares of the board). */
export type BoardFloat = { id: number; x: number; y: number; text: string; tone: "good" | "bad" | "info" };

type FreshTapBoardProps = {
	bubbles: Bubble[];
	card: Card;
	score: number;
	streak: number;
	/** Right taps so far on the current beat card, for the "next" chip. */
	beatStep: number;
	line: LineTravel;
	/** Current run time in ms. */
	clock: () => number;
	/** Bubbles the player already tapped; drawn popping and no longer tappable. */
	popped: ReadonlySet<string>;
	onTap: (bubble: Bubble, atMs: number) => void;
	frozen: boolean;
	shake: boolean;
	floats: BoardFloat[];
	className?: string;
};

/**
 * 04 · Gameplay (Figma 2646:119598). Every bubble's path comes from the server (where it enters, its speed, any
 * gravity flip); the board only draws it and reports taps. Positions update every frame straight on the DOM, so
 * React re-renders only when the server sends new state.
 */
const FreshTapBoard = ({ bubbles, card, score, streak, beatStep, line: lineTravel, clock, popped, onTap, frozen, shake, floats, className }: FreshTapBoardProps) => {
	const areaRef = useRef<HTMLDivElement>(null);
	const lineRef = useRef<HTMLDivElement>(null);
	const zoneRef = useRef<HTMLDivElement>(null);
	const nodes = useRef(new Map<string, HTMLButtonElement>());
	const latest = useRef({ bubbles, clock, frozen, card, line: lineTravel });
	useEffect(() => {
		latest.current = { bubbles, clock, frozen, card, line: lineTravel };
	});

	useEffect(() => {
		let frame = 0;
		const draw = () => {
			frame = requestAnimationFrame(draw);
			const area = areaRef.current;
			if (!area) return;
			const { bubbles: list, clock: now, frozen: still, card: c, line: travel } = latest.current;
			if (still) return;
			const t = now();
			const w = area.clientWidth;
			const h = area.clientHeight;
			const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
			for (const b of list) {
				const el = nodes.current.get(b.id);
				if (!el) continue;
				if (t < b.spawn_ms || t > b.end_ms) {
					el.style.visibility = "hidden";
					continue;
				}
				const [x, y] = posAt(b, t);
				const d = bubbleRem(b, w / rootPx) * rootPx;
				el.style.width = el.style.height = `${d}px`;
				el.style.visibility = "visible";
				el.style.transform = `translate3d(${x * w - d / 2}px, ${y * h - d / 2}px, 0)`;
			}
			const m = modOf(c, "line");
			if (m && lineRef.current && zoneRef.current) {
				const ly = lineY(c, m, travel, Math.max(t, c.play_ms)) * h;
				lineRef.current.style.transform = `translate3d(0, ${ly}px, 0)`;
				zoneRef.current.style.top = m.above ? "0px" : `${ly}px`;
				zoneRef.current.style.height = m.above ? `${ly}px` : `${h - ly}px`;
			}
		};
		frame = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(frame);
	}, []);

	const showLanes = card.kind === "lane" || !!modOf(card, "uneven");
	const line = modOf(card, "line");
	const tags = modTags(card);
	const beatNext = card.kind === "beat" && card.pattern ? card.pattern[beatStep % card.pattern.length] : undefined;

	return (
		<div className={cn("relative flex min-h-0 flex-1 flex-col", shake && "animate-[game-shake_0.25s_2]", className)}>
			{/* Score row and rule card (Figma 04 · Gameplay): the big score with SCORE under it, the yellow streak pill, and
			the wet green rule card across the board. */}
			<div className="relative z-20 mx-[2rem] mt-[0.4rem] flex items-end justify-between">
				<div className="flex flex-col">
					<Text
						Tag="span"
						aria-label="Score"
						className="bg-linear-to-b from-score-top to-score-bottom bg-clip-text font-aktiv text-[5.6rem] leading-[1.1] font-black text-transparent tabular-nums drop-shadow-[0_0.2rem_0_#ffffff]"
					>
						{formatScore(score)}
					</Text>
					<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.4rem] font-black text-green-ink">
						SCORE
					</Text>
				</div>
				<Text
					Tag="span"
					className="mb-[1.2rem] flex h-[3.6rem] items-center gap-[0.6rem] rounded-full bg-yellow px-[1.4rem] font-aktiv text-[1.8rem] font-black text-sprite-green shadow-[0_0.4rem_1rem_rgba(0,61,31,0.18)]"
				>
					<span aria-hidden className="size-[0.9rem] rounded-full bg-sprite-green" />
					STREAK ×{streak}
				</Text>
			</div>
			<div
				className={cn(
					"relative z-20 mx-[2rem] mt-[0.8rem] flex flex-col gap-[0.6rem] overflow-hidden rounded-[2rem] px-[1.8rem] py-[1.2rem] shadow-[0_0.6rem_1.6rem_rgba(11,122,55,0.3)]",
					card.kind === "bonus" && "bg-game-bonus",
				)}
			>
				{card.kind !== "bonus" && <Image src={ruleStrip} alt="" fill sizes="36rem" className="object-cover" />}
				<div className="relative flex items-center gap-[1.2rem]">
					<div className="flex min-w-0 flex-1 flex-col gap-[0.2rem]">
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.5rem] font-black text-white">
							{card.kind === "bonus" ? "BONUS ROUND" : "RULE NOW"}
						</Text>
						<Text Tag="span" className="font-aktiv text-[2.6rem] leading-[3rem] font-black text-white italic drop-shadow-[0_0.2rem_0.4rem_rgba(0,61,30,0.35)]">
							{beatNext ? `${STICKERS[beatNext].name[0].toUpperCase()}${STICKERS[beatNext].name.slice(1)} next` : cardTitle(card)}
						</Text>
					</div>
					<Image src={STICKERS[beatNext ?? cardIcon(card)].bubble} alt="" className="size-[5.2rem] shrink-0" sizes="52px" />
				</div>
				{card.kind === "beat" && card.pattern && (
					<div className="relative flex gap-[0.6rem]">
						{card.pattern.map((s, i) => (
							<Text
								Tag="span"
								key={`${s}-${i}`}
								className={cn(
									"rounded-full px-[1rem] py-[0.2rem] font-aktiv text-[1.1rem] font-black",
									i === beatStep % card.pattern!.length ? "bg-yellow text-navy" : "bg-white/25 text-white",
								)}
							>
								{STICKERS[s].name}
							</Text>
						))}
					</div>
				)}
				{tags && (
					<Text Tag="span" className="relative font-aktiv text-[1.2rem] font-bold text-yellow">
						{tags}
					</Text>
				)}
			</div>

			{/* The board is never shorter than the server's shape (width × 1.27): on a short screen it narrows, as a squat board would squeeze the gaps the server keeps between bubbles. A taller board only widens them. */}
			<div className="relative flex min-h-0 flex-1 items-center justify-center" style={{ containerType: "size" }}>
				<div
					ref={areaRef}
					style={{ width: `min(100cqw, ${100 / BOARD_ASPECT}cqh)` }}
					className="relative h-full touch-none overflow-hidden select-none"
				>
					{showLanes && (
						<div aria-hidden className="absolute inset-0 grid grid-cols-4">
							{Array.from({ length: LANES }, (_, i) => (
								<div
									key={i}
									className={cn(
										"border-white/50 not-last:border-r-[0.2rem] not-last:border-dashed",
										card.lanes?.includes(i) && "bg-yellow/20 shadow-[inset_0_0_2.4rem_rgba(255,210,0,0.45)]",
									)}
								/>
							))}
						</div>
					)}
					{line && (
						<>
							<div ref={zoneRef} aria-hidden className="absolute inset-x-0 bg-yellow/15" />
							<div ref={lineRef} aria-hidden className="absolute inset-x-0 top-0 h-[0.4rem] -translate-y-1/2 bg-yellow shadow-[0_0_1.2rem_rgba(255,210,0,0.9)]" />
						</>
					)}
					{bubbles.map((b) => {
						const isPopped = popped.has(b.id);
						return (
							<button
								key={b.id}
								type="button"
								aria-label={STICKERS[b.sticker].name}
								disabled={isPopped || frozen}
								ref={(el) => {
									if (el) nodes.current.set(b.id, el);
									else nodes.current.delete(b.id);
								}}
								onPointerDown={(e) => {
									e.preventDefault();
									if (!isPopped && !frozen) onTap(b, Math.round(clock()));
								}}
								style={{ visibility: "hidden" }}
								className="absolute top-0 left-0 will-change-transform"
							>
								<Image
									src={STICKERS[b.sticker].bubble}
									alt=""
									draggable={false}
									className={cn("size-full", isPopped && "animate-[game-pop_0.22s_ease-out_forwards]")}
									sizes="96px"
								/>
							</button>
						);
					})}
					<div aria-hidden className="pointer-events-none absolute inset-0">
						{floats.map((f) => (
							<span
								key={f.id}
								style={{ left: `${Math.min(Math.max(f.x, 0.12), 0.82) * 100}%`, top: `${Math.min(Math.max(f.y, 0.06), 0.92) * 100}%` }}
								className="absolute -translate-x-1/2"
							>
								<Text
									Tag="span"
									className={cn(
										"block animate-[game-float-up_0.9s_ease-out_forwards] font-aktiv text-[1.8rem] font-black whitespace-nowrap drop-shadow-[0_0.2rem_0_#fff]",
										f.tone === "good" ? "text-green" : f.tone === "bad" ? "text-game-red" : "text-navy",
									)}
								>
									{f.text}
								</Text>
							</span>
						))}
					</div>
				</div>
			</div>
		</div>
	);
};

export default FreshTapBoard;
