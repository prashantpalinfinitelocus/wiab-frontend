"use client";

import Image, { type StaticImageData } from "next/image";
import { useRef, useState } from "react";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";

export type Drop = {
	id: string;
	title: string;
	body: string;
	/** The prize art, exported with its shadow: `box` is the object in rem, `render` the image around it [x, y, w, h]. */
	art: { src: StaticImageData; box: [number, number]; render: [number, number, number, number] };
	/** How to enter: a link out (Instagram) or automatic from the bottle. */
	entry: { kind: "link"; label: string; href: string; note: string } | { kind: "auto"; label: string };
};

type SpaceDropsProps = {
	drops: Drop[];
	className?: string;
};

// Where a drop stands on the orbit (Figma 3669:301028): in front, or back to the right or left. Rem from the scene's
// top left; the scene is 39.3rem wide.
const SPOTS = {
	front: { x: 19.7, y: 23.3, scale: 1.1, rotate: 0, z: 3, opacity: 1 },
	right: { x: 30.7, y: 16.8, scale: 0.66, rotate: 8, z: 2, opacity: 0.95 },
	left: { x: 7.1, y: 17.1, scale: 0.66, rotate: -6, z: 1, opacity: 0.95 },
};

/** Swipe distance, in px, that turns the orbit. */
const SWIPE = 40;

/** Up for grabs (Figma 3669:301028 and the active drop states 3630:7138): the prizes revolve on an orbit, swiped
 * (or tapped) to turn; under them the drop in front says how to enter. */
const SpaceDrops = ({ drops, className }: SpaceDropsProps) => {
	const [active, setActive] = useState(0);
	const start = useRef<number | null>(null);
	const n = drops.length;
	const turn = (by: number) => setActive((a) => (a + by + n) % n);
	const drop = drops[active];

	const spot = (i: number) => {
		const offset = (i - active + n) % n;
		return offset === 0 ? SPOTS.front : offset === 1 ? SPOTS.right : SPOTS.left;
	};

	return (
		<div className={cn("flex flex-col lg:flex-row lg:items-center lg:justify-between", className)}>
			<div
				className="relative h-[39.2rem] touch-pan-y select-none lg:w-[39rem] lg:shrink-0 lg:scale-120"
				onPointerDown={(event) => void (start.current = event.clientX)}
				onPointerUp={(event) => {
					if (start.current === null) return;
					const dx = event.clientX - start.current;
					start.current = null;
					if (Math.abs(dx) > SWIPE) turn(dx < 0 ? 1 : -1);
				}}
				onPointerCancel={() => void (start.current = null)}
			>
				<span aria-hidden className="absolute top-[4rem] left-[4.6rem] size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.45),rgba(217,255,229,0.18)_50%,transparent)] blur-[2.4rem]" />
				{/* The orbit, seen at an angle. */}
				<span aria-hidden className="absolute top-[22rem] left-[2.4rem] h-[10rem] w-[34.5rem] rounded-[50%] border-[0.2rem] border-white/55" />
				{drops.map((d, i) => {
					const s = spot(i);
					const [w, h] = d.art.box;
					const [rx, ry, rw, rh] = d.art.render;
					const front = i === active;
					return (
						<button
							key={d.id}
							type="button"
							tabIndex={front ? -1 : 0}
							aria-hidden={front}
							aria-label={front ? undefined : `Show ${d.title}`}
							onClick={() => setActive(i)}
							className="absolute transition-[translate,scale,rotate,opacity] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1.1)] motion-reduce:transition-none"
							style={{
								left: 0,
								top: 0,
								width: `${w}rem`,
								height: `${h}rem`,
								translate: `${s.x - w / 2}rem ${s.y - h / 2}rem`,
								scale: s.scale,
								rotate: `${s.rotate}deg`,
								opacity: s.opacity,
								zIndex: s.z,
							}}
						>
							<Image
								src={d.art.src}
								alt=""
								sizes={`${rw}rem`}
								className="absolute max-w-none"
								style={{ left: `${rx}rem`, top: `${ry}rem`, width: `${rw}rem`, height: `${rh}rem` }}
							/>
						</button>
					);
				})}
			</div>

			<div aria-live="polite" className="relative -mt-[3rem] flex flex-col items-center gap-[0.8rem] px-[2.4rem] text-center lg:mt-0 lg:w-[44rem]">
				<div aria-hidden className="flex gap-[0.6rem]">
					{drops.map((d, i) => (
						<span key={d.id} className={cn("h-[0.6rem] rounded-full transition-all", i === active ? "w-[2rem] bg-sprite-yellow" : "w-[0.6rem] bg-white/50")} />
					))}
				</div>
				<Heading Tag="h3" className="font-aktiv text-[2rem] leading-[2.8rem] font-bold text-white">
					{drop.title}
				</Heading>
				<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-white/90">{drop.body}</Text>
				{drop.entry.kind === "link" ? (
					<>
						<a
							href={drop.entry.href}
							target="_blank"
							rel="noopener noreferrer"
							className="flex h-[5.2rem] w-full items-center justify-center gap-[0.8rem] rounded-full bg-white font-aktiv text-[1.6rem] leading-[2rem] font-bold text-sprite-green uppercase"
						>
							{drop.entry.label}
							<Icon name="share" className="size-[1.8rem]" />
							<span className="sr-only">: {drop.title} (opens in a new tab)</span>
						</a>
						<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-white/80">{drop.entry.note}</Text>
					</>
				) : (
					<Text Tag="span" className="rounded-full bg-sprite-yellow px-[1.2rem] py-[0.6rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-sprite-ink">
						{drop.entry.label}
					</Text>
				)}
			</div>
		</div>
	);
};

export default SpaceDrops;
