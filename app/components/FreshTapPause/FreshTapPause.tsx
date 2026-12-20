"use client";

import Image from "next/image";
import { useState } from "react";

import FreshTapHowTo from "@/app/components/FreshTapHowTo/FreshTapHowTo";
import { formatScore } from "@/app/lib/freshTap";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const pauseIcon = asset("/game/pause-icon.webp");
const ribbon = asset("/game/ribbon-paused.webp");

type FreshTapPauseProps = {
	pausesLeft: number;
	score: number;
	streak: number;
	busy: boolean;
	onResume: () => void;
	onQuit: () => void;
	className?: string;
};

/** 04 · Pause (Figma 2981:12750): the board stays behind a frosted veil under the header; on it the glass bubble with
 * its ice bars, the "Paused" ribbon (Refraktiv, a render), the run so far, RESUME, HOW TO PLAY (the rules over the
 * pause) and QUIT GAME. The server caps pauses, so the count shown is its own. */
const FreshTapPause = ({ pausesLeft, score, streak, busy, onResume, onQuit, className }: FreshTapPauseProps) => {
	const [rules, setRules] = useState(false);
	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Paused"
			className={cn("absolute inset-0 z-20 flex flex-col overflow-y-auto bg-game-veil/55 pt-[8.9rem] backdrop-blur-[1.8rem]", className)}
		>
			{rules ? (
				<FreshTapHowTo doneLabel="BACK" onDone={() => setRules(false)} className="pt-[2.4rem]" />
			) : (
				<div className="flex flex-1 flex-col items-center px-[2rem] pb-[3.2rem]">
					<Image src={pauseIcon} alt="" priority className="mt-[1.4rem] h-auto w-[22.5rem]" />
					<Heading Tag="h2" className="relative -mt-[4.2rem]">
						<Image src={ribbon} alt="Paused" priority className="h-auto w-[35.2rem] max-w-none" />
					</Heading>

					<div className="mt-[0.6rem] flex h-[8.4rem] w-full items-center justify-between rounded-[2.2rem] border-[0.15rem] border-white bg-linear-to-b from-white/95 to-game-card/80 px-[1.8rem] shadow-[0_1rem_2.2rem_rgba(10,79,181,0.16)]">
						<div className="flex flex-col">
							<Text
								Tag="span"
								className="bg-linear-to-b from-score-top to-score-bottom bg-clip-text font-aktiv text-[4.4rem] leading-[1.1] font-black text-transparent tabular-nums drop-shadow-[0_0.2rem_0_#ffffff]"
							>
								{formatScore(score)}
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.4rem] font-black text-green-ink">
								SCORE
							</Text>
						</div>
						<Text
							Tag="span"
							className="flex h-[3.6rem] items-center gap-[0.6rem] rounded-full bg-yellow px-[1.4rem] font-aktiv text-[1.8rem] font-black text-sprite-green"
						>
							<span aria-hidden className="size-[0.9rem] rounded-full bg-sprite-green" />
							STREAK ×{streak}
						</Text>
					</div>

					<div className="mt-[3rem] flex w-full flex-col gap-[1.6rem]">
						<button
							type="button"
							onClick={onResume}
							disabled={busy}
							className="h-[5.6rem] w-full rounded-full border-[0.15rem] border-white bg-green font-aktiv text-[1.8rem] font-black text-white shadow-[0_0.3rem_0_#fff,0_0.8rem_1.8rem_rgba(11,94,43,0.25)] disabled:opacity-60"
						>
							RESUME
						</button>
						<button
							type="button"
							onClick={() => setRules(true)}
							className="h-[5.6rem] w-full rounded-full border-[0.15rem] border-green bg-white font-aktiv text-[1.8rem] font-black text-game-title"
						>
							HOW TO PLAY
						</button>
					</div>
					<button
						type="button"
						onClick={onQuit}
						disabled={busy}
						className="mt-[1.8rem] font-aktiv text-[1.8rem] leading-[2.3rem] font-black text-game-title underline decoration-[0.2rem] underline-offset-[0.5rem] disabled:opacity-60"
					>
						QUIT GAME
					</button>
					<Text className="mt-[1.2rem] font-aktiv text-[1.2rem] font-medium text-green-ink/70">
						{pausesLeft > 0 ? `${pausesLeft} more ${pausesLeft === 1 ? "pause" : "pauses"} this run.` : "That was your last pause this run."}
					</Text>
				</div>
			)}
		</div>
	);
};

export default FreshTapPause;
