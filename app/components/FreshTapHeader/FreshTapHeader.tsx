"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import MainMenu from "@/app/components/MainMenu/MainMenu";

import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const condensation = asset("/chrome/band-condensation.webp");
const spriteLogo = asset("/chrome/sprite-logo-white.png");

type FreshTapHeaderProps = {
	className?: string;
	/** Off play: the home button on the right (Figma lobby and result; How to play has none). */
	home?: boolean;
	/** For the menu's profile or Log in card. */
	signedIn?: boolean;
	/** In play: pause button, clock and lives. Otherwise a close link back home. */
	hud?: {
		clock: string;
		lives: number;
		maxLives: number;
		/** Paused: the button shows ▶ and resumes (Figma 04 · Pause). */
		paused?: boolean;
		onPause?: () => void;
		pauseDisabled?: boolean;
		muted: boolean;
		onMute: () => void;
	};
};

/** Game header (Figma Game_ClearHaiFreshHai 04 · Gameplay): the green condensation band across the top, and on it
 * the dark glass bar (353 × 57, black 30%) with pause, logo, clock and the yellow life dots. Off play it has a home
 * button instead, and the menu button on the left (Figma 01 Lobby, 02 How to play). */
const MenuGlyph = ({ className }: { className?: string }) => (
	<svg viewBox="0 0 24 17" fill="none" aria-hidden className={className}>
		<path d="M4 2h16M4 8.5h16M4 15.2h16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
	</svg>
);

const FreshTapHeader = ({ className, hud, home = true, signedIn }: FreshTapHeaderProps) => {
	const [menuOpen, setMenuOpen] = useState(false);
	return (
		<>
			<div className={cn("relative z-30 pt-[1.6rem] pb-[1.6rem]", className)}>
				<div aria-hidden className="absolute inset-x-0 top-0 h-full overflow-hidden rounded-b-[2.4rem] bg-sprite-green shadow-[0_0.6rem_1.6rem_rgba(0,64,26,0.25)]">
					<Image src={condensation} alt="" priority sizes="40rem" className="absolute top-0 left-0 h-auto w-[39.7rem] max-w-none" />
					<span className="absolute inset-0 bg-linear-to-b from-band-shade/85 to-band-shade-low/70 to-60% opacity-50" />
				</div>
				<header className="relative mx-[2rem] flex h-[5.7rem] items-center gap-[1.2rem] rounded-[3.6rem] bg-black/30 px-[1.6rem] shadow-[0_0.4rem_1.6rem_rgba(0,61,30,0.2)] backdrop-blur-[1.2rem]">
					{hud ? (
						<button
							type="button"
							onClick={hud.onPause}
							disabled={hud.pauseDisabled}
							aria-label={hud.paused ? "Resume" : "Pause"}
							className="flex size-[2.4rem] items-center justify-center gap-[0.5rem] disabled:opacity-40"
						>
							{hud.paused ? (
								<span aria-hidden className="ml-[0.3rem] size-0 border-y-[0.8rem] border-l-[1.3rem] border-y-transparent border-l-white" />
							) : (
								<>
									<span className="h-[1.6rem] w-[0.45rem] rounded-full bg-white" />
									<span className="h-[1.6rem] w-[0.45rem] rounded-full bg-white" />
								</>
							)}
						</button>
					) : (
						<button
							type="button"
							aria-label={menuOpen ? "Close menu" : "Open menu"}
							aria-expanded={menuOpen}
							onClick={() => setMenuOpen((open) => !open)}
							className="flex size-[2.4rem] items-center justify-center text-white"
						>
							<MenuGlyph className="h-[1.7rem] w-[2.4rem]" />
						</button>
					)}
					<Image src={spriteLogo} alt="Sprite" className="h-[3.3rem] w-[7.9rem] object-contain" sizes="7.9rem" priority />
					{!hud && home && (
						<Link href="/" aria-label="Home" className="ml-auto flex size-[3.6rem] items-center justify-center rounded-full bg-white/20 text-white">
							<Icon name="home" className="size-[2rem]" />
						</Link>
					)}
					{hud && (
						<div className="ml-auto flex items-center gap-[1.2rem]">
							<Text Tag="span" aria-label="Time left" className="font-aktiv text-[2.6rem] leading-none font-black text-white tabular-nums">
								{hud.clock}
							</Text>
							<span className="flex gap-[0.4rem]" aria-label={`${hud.lives} ice cubes left`}>
								{Array.from({ length: hud.maxLives }, (_, i) => (
									<span
										key={i}
										className={cn(
											"size-[2.2rem] rounded-full border-[0.2rem] border-white transition-colors duration-500",
											i < hud.lives ? "bg-yellow" : "bg-transparent",
										)}
									/>
								))}
							</span>
							<button
								type="button"
								onClick={hud.onMute}
								aria-label={hud.muted ? "Sound on" : "Sound off"}
								aria-pressed={hud.muted}
								className="flex size-[2.6rem] items-center justify-center text-[1.8rem] leading-none text-white"
							>
								{hud.muted ? "🔇" : "🔊"}
							</button>
						</div>
					)}
				</header>
			</div>
			{!hud && <MainMenu open={menuOpen} onClose={() => setMenuOpen(false)} signedIn={signedIn} />}
		</>
	);
};

export default FreshTapHeader;
