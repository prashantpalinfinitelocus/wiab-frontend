"use client";

import { useRef, useState, type PointerEvent } from "react";

import MediaVideo, { type MediaVideoItem } from "@/app/components/MediaVideo/MediaVideo";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import { asset } from "@/app/lib/assets";

const playButton = asset("/media/play-button.svg");

type MediaTruthSpiceProps = {
	videos: MediaVideoItem[];
	className?: string;
};

/** Card width (33rem) + gap (1.2rem). */
const STEP_REM = 34.2;
const SWIPE_PX = 40;

/** Slot of card `k` relative to the active card: -1 left, 0 centre, 1 right, … (looping). */
const slotOf = (k: number, active: number, count: number) => {
	const d = (((k - active) % count) + count) % count;
	return d > count / 2 ? d - count : d;
};

/**
 * MW/Media/Truth & Spice (Figma 775:102982): looping 16:9 video carousel,
 * side cards at 50%, green active dot. Swipe, tap a side card or a dot.
 */
const MediaTruthSpice = ({ videos, className }: MediaTruthSpiceProps) => {
	const [{ active, previous }, setState] = useState({ active: 0, previous: 0 });
	const startX = useRef<number | null>(null);
	const count = videos.length;

	const goTo = (index: number) =>
		setState((s) => ({ active: ((index % count) + count) % count, previous: s.active }));

	const onPointerDown = (e: PointerEvent) => {
		startX.current = e.clientX;
	};
	const onPointerUp = (e: PointerEvent) => {
		if (startX.current === null) return;
		const dx = e.clientX - startX.current;
		startX.current = null;
		if (Math.abs(dx) > SWIPE_PX) goTo(active + (dx < 0 ? 1 : -1));
	};

	return (
		<section className={cn("relative h-[27rem] overflow-clip pt-[2rem]", className)} aria-roledescription="carousel">
			<Heading Tag="h2" className="px-[2rem] text-[1.6rem] leading-[2rem] font-bold whitespace-nowrap text-ink-cool">
				SPRITE® TRUTH &amp; SPICE
			</Heading>
			<div
				className="relative mt-[1.6rem] h-[18.6rem] touch-pan-y"
				onPointerDown={onPointerDown}
				onPointerUp={onPointerUp}
				onPointerCancel={() => (startX.current = null)}
			>
				{videos.map((video, k) => {
					const slot = slotOf(k, active, count);
					// A card that wraps from one side to the other jumps without animating.
					const wrapped = Math.abs(slot - slotOf(k, previous, count)) > 1;
					const isActive = slot === 0;
					return (
						<div
							key={video.id}
							aria-hidden={!isActive}
							onClick={isActive ? undefined : () => goTo(k)}
							style={{ transform: `translateX(${slot * STEP_REM}rem)` }}
							className={cn(
								"absolute top-0 left-[3rem] h-[18.6rem] w-[33rem] overflow-clip rounded-[2rem] bg-black",
								!wrapped && "transition-[transform,opacity] duration-300 ease-out",
								!isActive && "cursor-pointer opacity-50",
							)}
						>
							<MediaVideo
								video={video}
								playIcon={playButton}
								playClassName="top-[6.5rem] left-[13.7rem] size-[5.6rem]"
								inactive={!isActive}
								sizes="33rem"
							/>
						</div>
					);
				})}
			</div>
			<div className="mt-[1.6rem] flex justify-center gap-[1rem]">
				{videos.map((video, k) => (
					<button
						key={video.id}
						type="button"
						aria-label={`Show ${video.title}`}
						aria-current={k === active}
						onClick={() => goTo(k)}
						className={cn(
							"h-[0.4rem] rounded-[0.2rem] transition-[width,background-color] duration-300",
							k === active ? "w-[4.8rem] bg-green" : "w-[2.4rem] bg-dot",
						)}
					/>
				))}
			</div>
		</section>
	);
};

export default MediaTruthSpice;
