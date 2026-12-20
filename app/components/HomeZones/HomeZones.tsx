"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const canBlank = asset("/home3/can-blank.webp");
const sparkle = asset("/home3/sparkle.svg");
const comingSoonTitle = asset("/home3/t-coming-soon.webp");

/** A Freshness Zone: a live one has its can art, title (a display-face export) and link; the rest are frosted blanks. */
export type Zone =
	| { id: string; live: true; name: string; title: { src: StaticImageData; height: number }; status: string; can: StaticImageData; href: string }
	| { id: string; live: false };

type HomeZonesProps = {
	zones: Zone[];
	className?: string;
};

/** A can off to the side is drawn at 77% (Figma D1: 291px next to the 377px can in front). */
const SIDE = 0.77;

/** The frosted blank can of a zone still to come, exported with its shadow around the 37.7rem can box. */
const BlankCan = () => (
	<Image src={canBlank} alt="" sizes="40rem" className="absolute top-[-1.1rem] left-[-1.18rem] h-[45.24rem] w-[40.26rem] max-w-none opacity-85" />
);

// Sparkles around the can in front (Figma D1 "sparkle (first fold)"), in rem inside the carousel.
const sparkles = [
	{ left: 13.9, top: 11.1, size: 2.2, delay: "0s" },
	{ left: 25.9, top: 12.7, size: 1.8, delay: "0.6s" },
	{ left: 27.1, top: 25.9, size: 1.6, delay: "1.2s" },
	{ left: 13.1, top: 26.9, size: 1.4, delay: "1.8s" },
];

/** Freshness Zones can carousel (Figma D1 3468:10311, scrolled D1b 3676:8032): one can per zone, swiped sideways. The
 * can in front is full size with its name under it; the live zone's can opens its space, a zone still to come is a
 * frosted blank marked Coming soon. */
const HomeZones = ({ zones, className }: HomeZonesProps) => {
	const track = useRef<HTMLUListElement>(null);
	const slides = useRef<(HTMLElement | null)[]>([]);

	useEffect(() => {
		const el = track.current;
		if (!el) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const mid = el.scrollLeft + el.clientWidth / 2;
			for (const slide of slides.current) {
				if (!slide) continue;
				const d = (slide.offsetLeft + slide.offsetWidth / 2 - mid) / slide.offsetWidth;
				const k = Math.min(1, Math.abs(d));
				slide.style.setProperty("--k", String(k));
				// The can nearest the middle is drawn over its neighbours.
				slide.style.zIndex = String(Math.round(10 - 5 * k));
			}
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		// Open on the first zone; the blank before it peeks in from the left.
		const first = slides.current[1];
		if (first) el.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - el.clientWidth / 2;
		update();
		el.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			el.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			cancelAnimationFrame(frame);
		};
	}, []);

	// A blank before the first zone, peeking in from the left; it snaps to the front like any other can.
	const slots: Zone[] = [{ id: "before", live: false }, ...zones];

	const bringToFront = (i: number) => {
		const el = track.current;
		const slide = slides.current[i];
		if (el && slide) el.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
	};

	return (
		<div className={cn("relative h-[41.4rem]", className)}>
			{/* Glow behind the can in front. */}
			<span aria-hidden className="absolute top-[6.6rem] left-[9.2rem] h-[30.5rem] w-[22.4rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.5),rgba(204,242,255,0.2)_50%,transparent)] blur-[2.4rem]" />
			<ul
				ref={track}
				aria-label="Freshness Zones"
				className="relative flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden px-[calc(50%-6.8rem)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{slots.map((zone, i) => {
					// Scaled down and dimmed with distance from the middle (--k: 0 in front, 1 to the side).
					const can = (
						<span
							aria-hidden
							className="absolute top-0 left-1/2 block size-[37.7rem] origin-[50%_55%] -translate-x-1/2 transition-transform duration-75"
							style={{ scale: `calc(1 - ${1 - SIDE} * var(--k, 1))` }}
						>
							{zone.live ? (
								<Image src={zone.can} alt="" sizes="37.7rem" priority={i === 1} className="size-full drop-shadow-[0_2rem_3.2rem_rgba(0,13,77,0.5)]" />
							) : (
								<BlankCan />
							)}
							{!zone.live && (
								<span
									className="absolute top-[18.6rem] left-1/2 flex h-[2.8rem] -translate-x-1/2 items-center gap-[0.6rem] rounded-full bg-sprite-yellow px-[1.2rem] text-sprite-ink"
									style={{ opacity: "calc(1 - var(--k, 1) * 2)" }}
								>
									<Icon name="lock" className="size-[1.4rem]" />
									<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap uppercase">
										Coming soon
									</Text>
								</span>
							)}
						</span>
					);
					const label = (
						<span className="absolute top-[34.2rem] left-1/2 flex w-[22rem] -translate-x-1/2 flex-col items-center text-center" style={{ opacity: "calc(1 - var(--k, 1) * 1.6)" }}>
							{zone.live ? (
								<Image src={zone.title.src} alt={zone.name} style={{ height: `${zone.title.height}rem` }} className="-mb-[0.86rem] w-auto" />
							) : (
								<Image src={comingSoonTitle} alt="Coming soon" className="mt-[1.04rem] mb-[0.5rem] h-[2.25rem] w-auto" />
							)}
							<Text Tag="span" className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-white/90 [text-shadow:0_0.2rem_1.2rem_rgba(0,26,102,0.45)]">
								{zone.live ? zone.status : "A new zone opens here next"}
							</Text>
						</span>
					);
					return (
						<li key={zone.id} ref={(el) => void (slides.current[i] = el)} className="relative w-[13.6rem] shrink-0 snap-center">
							{zone.live ? (
								<Link href={zone.href} aria-label={`${zone.name}: ${zone.status}`} className="absolute inset-y-0 left-1/2 w-[22rem] -translate-x-1/2">
									{can}
									{label}
								</Link>
							) : (
								<button type="button" aria-label="Coming soon: a new zone opens here next" onClick={() => bringToFront(i)} className="absolute inset-y-0 left-1/2 w-[22rem] -translate-x-1/2">
									{can}
									{label}
								</button>
							)}
						</li>
					);
				})}
			</ul>
			{sparkles.map((s, i) => (
				<Image
					key={i}
					src={sparkle}
					alt=""
					className="pointer-events-none absolute animate-twinkle motion-reduce:animate-none"
					style={{ left: `${s.left}rem`, top: `${s.top}rem`, width: `${s.size}rem`, height: `${s.size}rem`, animationDelay: s.delay }}
				/>
			))}
		</div>
	);
};

export default HomeZones;
