import Image from "next/image";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const burstRays = asset("/game/burst-rays.png");
const sun = asset("/game/bubble-sun.png");

type FreshTapGetReadyProps = { className?: string };

/**
 * Shows the instant START / PLAY AGAIN is tapped, while the server deals the run, in the look of the rule intro
 * (Figma 03 · New rule) so it flows straight into the first card's "New rule in 3…".
 */
const FreshTapGetReady = ({ className }: FreshTapGetReadyProps) => (
	<div
		role="status"
		aria-live="polite"
		className={cn(
			"pointer-events-none absolute inset-0 z-50 flex animate-[game-fade-in_0.2s_ease-out_both] flex-col items-center justify-center overflow-hidden bg-game-sky/80 backdrop-blur-[0.6rem]",
			className,
		)}
	>
		<Image
			src={burstRays}
			alt=""
			aria-hidden
			sizes="420px"
			className="absolute top-1/2 left-1/2 w-[42rem] max-w-none -translate-x-1/2 -translate-y-[62%] animate-[game-spin_24s_linear_infinite] opacity-60"
		/>
		<Text className="relative animate-[game-chip-in_0.3s_ease-out_both] rounded-full bg-yellow px-[1.4rem] py-[0.5rem] font-aktiv text-[1.2rem] font-black tracking-[0.06em] text-green-ink">
			● GET READY…
		</Text>
		<div className="relative mt-[2rem] size-[16rem] animate-[game-ring-in_0.45s_cubic-bezier(0.3,1.4,0.5,1)_both]">
			<svg viewBox="0 0 220 220" aria-hidden className="absolute inset-0 animate-[game-spin_1.2s_linear_infinite]">
				<circle cx="110" cy="110" r="100" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="12" />
				<circle cx="110" cy="110" r="100" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeDasharray="160 468" className="text-green" />
			</svg>
			<Image src={sun} alt="" className="absolute inset-[2.4rem] size-[11.2rem] animate-[game-drift_2s_ease-in-out_infinite]" sizes="112px" priority />
		</div>
		<div className="relative mt-[2.4rem] w-[calc(100%+6rem)] -rotate-3 animate-[game-ribbon-in_0.5s_cubic-bezier(0.2,0.9,0.3,1)_0.1s_both] bg-rule-strip py-[1rem]">
			<Text className="text-center font-aktiv text-[3.4rem] leading-[3.8rem] font-black text-white italic">Fresh Tap</Text>
		</div>
	</div>
);

export default FreshTapGetReady;
