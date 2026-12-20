"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const fizzBig = asset("/chrome/fizz-big.svg");
const fizzSmall = asset("/chrome/fizz-small.svg");

/** A bubble's top left in rem from the top of its container, and whether it is the big one. */
export type Bubble = { x: number; y: number; big?: boolean };

/** The trio every inner page carries (Figma LB3 3701:8932, N2 3678:8433, I2 3773:23343): a small one under the
 * band on the right, a big one lower down on the right edge and a small one on the left. */
export const PAGE_BUBBLES: Bubble[] = [
	{ x: 35.2, y: 22.6 },
	{ x: 33, y: 76.4, big: true },
	{ x: 2.4, y: 85.4 },
];

/** Fizz bubbles (Figma component 3557:4545 "tap to pop, distraction"): they bob over the page just for fun and a
 * tap pops one, which stays popped. */
const FizzBubbles = ({ bubbles = PAGE_BUBBLES, className }: { bubbles?: Bubble[]; className?: string }) => {
	const [popped, setPopped] = useState<number[]>([]);
	return (
		<div aria-hidden className={cn("pointer-events-none absolute inset-0 z-[2] overflow-hidden", className)}>
			{bubbles.map((b, i) => {
				const isPopped = popped.includes(i);
				return (
					<button
						key={i}
						type="button"
						tabIndex={-1}
						onClick={() => setPopped((p) => [...p, i])}
						className={cn(
							"absolute animate-bob motion-reduce:animate-none",
							isPopped ? "pointer-events-none" : "pointer-events-auto",
						)}
						style={{ left: `${b.x}rem`, top: `${b.y}rem`, animationDelay: `${(i % 5) * 0.3}s`, animationDuration: `${2.4 + (i % 3) * 0.6}s` }}
					>
						<Image
							src={b.big ? fizzBig : fizzSmall}
							alt=""
							className={cn(b.big ? "h-[7.9rem] w-[7.2rem]" : "h-[3.6rem] w-[3.4rem]", isPopped && "animate-fizz-pop")}
						/>
						{isPopped && (
							<span className="absolute inset-[18%] animate-fizz-ring rounded-full border-[0.15rem] border-white/85" />
						)}
					</button>
				);
			})}
		</div>
	);
};

export default FizzBubbles;
