import Image from "next/image";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const droplets = asset("/game/droplets.png");
const iceBack1 = asset("/game/ice-back-1.png");
const iceBack2 = asset("/game/ice-back-2.png");
const iceTop = asset("/game/ice-top.png");

/** Game frame background (Figma 2646:117389): sky gradient, ice walls along the top, droplets. */
const GameBackdrop = ({ className, frosted }: { className?: string; frosted?: boolean }) => (
	<div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-game", className)}>
		<Image src={iceBack1} alt="" className="absolute top-[-17.5rem] left-[-13rem] w-[44.7rem] max-w-none opacity-90" sizes="447px" priority />
		<Image src={iceBack2} alt="" className="absolute top-[-19.5rem] left-[0.2rem] w-[44.7rem] max-w-none opacity-90" sizes="447px" priority />
		<Image src={iceTop} alt="" className="absolute top-[-12rem] left-[-6rem] w-[44.7rem] max-w-none" sizes="447px" priority />
		<Image src={droplets} alt="" className="absolute top-[3.8rem] left-[-0.3rem] w-[39.5rem] max-w-none opacity-80" sizes="395px" />
		{frosted && <div className="absolute inset-0 bg-white/40 backdrop-blur-[0.6rem]" />}
	</div>
);

export default GameBackdrop;
