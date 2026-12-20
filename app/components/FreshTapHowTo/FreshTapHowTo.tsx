import Image, { type StaticImageData } from "next/image";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const bubbleCan = asset("/game/bubble-lolla_can.png");
const bubbleLemon = asset("/game/bubble-lemon.png");
const bubbleLogo = asset("/game/bubble-sprite_logo.png");
const bubbleIce = asset("/game/how-to/ice.webp");
const bubbleSkull = asset("/game/how-to/skull.webp");
const title = asset("/game/how-to/title.webp");
const ruleStrip = asset("/game/rule-strip.webp");

/** `framed`: a Figma how-to render, which carries its own glow margin; the game's bubbles are drawn to their edge. */
type Rule = { bubble: StaticImageData; framed?: boolean; title: string; body: string };

/** Figma's five rules. "Don't miss a beat" says what the game does: four misses in a row melt an ice cube (a life).
 * The bubbles lead with Sprite (logo, lemon, ice, bottle); the Lollapalooza skull is the one to leave. */
const rules: Rule[] = [
	{ bubble: bubbleLogo, title: "Read the card", body: "A new sticker rule every 15 seconds." },
	{ bubble: bubbleLemon, title: "Tap what it says", body: "Only pop the stickers named on the card." },
	{ bubble: bubbleSkull, framed: true, title: "Leave the rest", body: "A wrong tap costs you a life." },
	{ bubble: bubbleIce, framed: true, title: "Don’t miss a beat", body: "Four misses in a row cost you a life too." },
	{ bubble: bubbleCan, title: "Grab the Sprite can", body: "60 bonus points, whatever the card says." },
];

type FreshTapHowToProps = {
	onDone: () => void;
	/** Button label: GOT IT before a first run, BACK when opened from the lobby. */
	doneLabel?: string;
	className?: string;
};

/** 02 · How to play (Figma 2981:14186): the wet green "Before you start" strip with its frosted title (Refraktiv,
 * not shipped: a 3x render), then the glass panel of five rules, each led by its bubble, and GOT IT. */
const FreshTapHowTo = ({ onDone, doneLabel = "GOT IT", className }: FreshTapHowToProps) => (
	<section className={cn("flex min-h-0 flex-1 flex-col px-[2rem] pt-[5.6rem] [@media(max-height:800px)]:pt-[2.4rem] [@media(max-height:600px)]:pt-[1.6rem]", className)}>
		<div className="relative h-[9.6rem] shrink-0 overflow-hidden rounded-[2rem] px-[1.8rem] pt-[1.4rem] shadow-[0_1.7rem_2.6rem_-0.2rem_rgba(0,40,22,0.42),0_0.3rem_0.5rem_rgba(0,40,22,0.3)]">
			<Image src={ruleStrip} alt="" fill sizes="36rem" className="object-cover" />
			<Text className="relative font-aktiv text-[1.2rem] leading-[1.5rem] font-black text-white">BEFORE YOU START</Text>
			<Heading Tag="h1" className="relative -ml-[0.2rem]">
				<Image src={title} alt="How to play" priority className="h-auto w-[20.9rem]" />
			</Heading>
		</div>

		{/* The bubbles sit inside the panel: they are see-through, so a panel edge behind them showed as a line. On a short
		    screen the rows tighten, and the panel scrolls rather than push GOT IT off the bottom. */}
		<div className="relative mt-[2.4rem] mb-[1.6rem] min-h-0 shrink overflow-y-auto overscroll-contain rounded-[2.6rem] border-[0.15rem] border-white bg-linear-to-b from-white/92 to-game-panel/60 shadow-[0_0.8rem_1.8rem_rgba(10,79,181,0.16),inset_0_0.2rem_0_#fff] backdrop-blur-[0.8rem] [@media(max-height:600px)]:mt-[1.6rem]">
			<ol className="flex flex-col py-[0.8rem] pr-[1.2rem] pl-[0.8rem] [@media(max-height:600px)]:py-[0.6rem]">
				{rules.map((r) => (
					<li key={r.title} className="flex h-[7.2rem] items-center gap-[1.2rem] [@media(max-height:600px)]:h-[6.4rem]">
						<span className="flex size-[7.4rem] shrink-0 items-center justify-center [@media(max-height:600px)]:size-[6.4rem]">
							<Image src={r.bubble} alt="" sizes="7.4rem" className={cn("h-auto", r.framed ? "w-full" : "w-[84%]")} />
						</span>
						<div className="flex min-w-0 flex-1 flex-col gap-[0.2rem]">
							<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2rem] font-black text-game-title">
								{r.title}
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-game-copy">
								{r.body}
							</Text>
						</div>
					</li>
				))}
			</ol>
		</div>

		<button
			type="button"
			onClick={onDone}
			className="mt-auto mb-[max(3.2rem,env(safe-area-inset-bottom))] h-[5.6rem] w-full [@media(max-height:800px)]:mb-[max(2rem,env(safe-area-inset-bottom))] shrink-0 rounded-full border-[0.15rem] border-white bg-green pt-[0.2rem] font-aktiv text-[1.8rem] leading-[2.3rem] font-black text-white shadow-[0_0.3rem_0_#fff,0_0.8rem_1.8rem_rgba(11,94,43,0.25)] active:translate-y-[0.2rem]"
		>
			{doneLabel}
		</button>
	</section>
);

export default FreshTapHowTo;
