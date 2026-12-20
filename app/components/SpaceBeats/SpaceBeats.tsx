import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import FizzBubbles, { type Bubble } from "@/app/components/FizzBubbles/FizzBubbles";
import SpaceCountdown from "@/app/components/SpaceCountdown/SpaceCountdown";
import SpaceDrops, { type Drop } from "@/app/components/SpaceDrops/SpaceDrops";
import SpaceTabs from "@/app/components/SpaceTabs/SpaceTabs";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const can = asset("/spaces/beats/can.webp");
const crowdBg = asset("/spaces/beats/crowd.webp");
const divider = asset("/spaces/beats/divider.webp");
const fold2Bg = asset("/spaces/beats/fold2.webp");
const fold4Bg = asset("/spaces/beats/fold4.webp");
const logos = asset("/spaces/beats/logos.webp");
const n01 = asset("/spaces/beats/n01.webp");
const n02 = asset("/spaces/beats/n02.webp");
const n03 = asset("/spaces/beats/n03.webp");
const stage = asset("/spaces/beats/stage.webp");
const stub = asset("/spaces/beats/stub.svg");
const tFreshBeats = asset("/spaces/beats/t-fresh-beats.webp");
const tFreshTap = asset("/spaces/beats/t-fresh-tap.webp");
const tFromTheCrowd = asset("/spaces/beats/t-from-the-crowd.webp");
const tKnowBefore = asset("/spaces/beats/t-know-before.webp");
const tUpForGrabs = asset("/spaces/beats/t-up-for-grabs.webp");
const topBand = asset("/spaces/beats/top-band.webp");
const world = asset("/spaces/beats/world.webp");
const sparkle = asset("/home3/sparkle.svg");

export type CrowdPost = { title: string; by: string; image: StaticImageData };

export type BeatsSpace = {
	/** Its URL: /spaces/<id>. */
	id: string;
	name: string;
	intro: string;
	event: { label: string; dates: string; venue: string; /** ISO time the festival opens: the stub counts down to it. */ startsOn: string };
	drops: Drop[];
	play: { body: string; steps: string[]; href: string };
	/** From the crowd: still photos for now (no uploads yet). */
	crowd: CrowdPost[];
	info: { label: string; value: string }[];
};

const tabs = [
	{ id: "drops", label: "Drops" },
	{ id: "fresh-tap", label: "Fresh Tap" },
	{ id: "info", label: "Info" },
];

// Positions below are design px / 10 from the top of the page (Figma y minus the 54px status bar).
const sparkles = [
	{ x: 17.6, y: 10.6, size: 3 },
	{ x: 35.8, y: 13.6, size: 2.2 },
	{ x: 37, y: 26.6, size: 1.6 },
	{ x: 16.6, y: 29.6, size: 1.8 },
	{ x: 35, y: 38.6, size: 2.8 },
	{ x: 19.4, y: 43.6, size: 2 },
];

const bubbles: Bubble[] = [
	{ x: 31.8, y: 43.2, big: true },
	{ x: 35.6, y: 41.6 },
	{ x: 21.2, y: 73 },
	{ x: 31.8, y: 104.2, big: true },
	{ x: 35.2, y: 136.8 },
	{ x: -0.4, y: 152, big: true },
	{ x: 33.4, y: 185, big: true },
	{ x: 35.6, y: 204 },
	{ x: 24.8, y: 214.6 },
	{ x: 30, y: 307.2 },
];

const numbers = [n01, n02, n03];

const display = "font-aktiv text-white";
const label = "font-aktiv text-[1.2rem] leading-[1.6rem] font-black tracking-[0.04em] uppercase";

/** Fresh Beats, the Lollapalooza space v2 (Figma 3669:300870, first fold 3669:298509): the event stub, wristband tabs,
 * Up for grabs, the Fresh Tap play block, From the crowd and Know before you go. The display-face headings are
 * Figma exports; their text is the image's alt.
 * Desktop (Figma Web · Fresh Beats 4296:36773): the same layers re-placed for 1280: each fold's art full width, the
 * copy in the 1040 column's left and the can, the stage and the prizes on its right; the crowd in one row of three. */
const SpaceBeats = ({ space }: { space: BeatsSpace }) => (
	<div className="relative h-[322rem] shrink-0 overflow-hidden lg:h-[333.6rem] bg-linear-to-b from-green from-30% via-[#007634] via-70% to-[#004e24]">
		{/* Backdrops: the Lolla world, then each fold's art feathered into the one above. */}
		<Image src={world} alt="" priority sizes="39.3rem" className="absolute top-[-5.4rem] left-0 h-[85.2rem] w-[39.3rem] max-w-none lg:top-0 lg:h-[80rem] lg:w-full lg:object-cover" />
		<div aria-hidden className="absolute top-[71rem] left-0 h-[96rem] w-[39.3rem] [mask-image:linear-gradient(to_bottom,transparent,black_7%)] lg:top-[76rem] lg:h-[85rem] lg:w-full">
			<Image src={fold2Bg} alt="" sizes="(min-width: 1024px) 100vw, 39.3rem" className="size-full object-cover" />
		</div>
		<Image src={crowdBg} alt="" sizes="39.3rem" className="absolute top-[177.4rem] left-0 h-[76rem] w-[39.3rem] max-w-none lg:top-[233.5rem] lg:h-[64rem] lg:w-full lg:object-cover" />
		<div aria-hidden className="absolute top-[240.6rem] left-0 h-[89.6rem] w-[39.3rem] [mask-image:linear-gradient(to_bottom,transparent,black_14%)] lg:top-[290rem] lg:h-[44rem] lg:w-full">
			<Image src={fold4Bg} alt="" sizes="(min-width: 1024px) 100vw, 39.3rem" className="size-full object-cover" />
		</div>
		<Image src={topBand} alt="" priority sizes="42.5rem" className="absolute top-[-6.4rem] left-[-1.6rem] h-[16.8rem] w-[42.5rem] max-w-none lg:hidden" />

		<FizzBubbles bubbles={bubbles} className="z-auto lg:hidden" />

		{/* First fold. */}
		<span aria-hidden className="absolute top-[7.6rem] left-[13rem] h-[44rem] w-[32rem] lg:top-[16rem] lg:left-[calc(50%+6rem)] lg:h-[56rem] lg:w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.55),rgba(204,255,217,0.22)_50%,transparent)] blur-[2.4rem]" />
		<Image src={can} alt="" priority sizes="60rem" className="absolute top-[8rem] left-[4.6rem] size-[49.06rem] max-w-none lg:top-[13rem] lg:left-[calc(50%-4rem)] lg:size-[64rem]" />
		<div aria-hidden className="absolute top-0 left-0 h-[60rem] w-[39rem] lg:top-[8rem] lg:left-[calc(50%+6rem)]">
		{sparkles.map((s, i) => (
			<Image
				key={i}
				src={sparkle}
				alt=""
				className="absolute animate-twinkle motion-reduce:animate-none"
				style={{ left: `${s.x}rem`, top: `${s.y}rem`, width: `${s.size}rem`, height: `${s.size}rem`, animationDelay: `${i * 0.4}s` }}
			/>
		))}
		</div>
		<Heading Tag="h1" className="absolute top-[14.03rem] left-[2.14rem] lg:top-[22rem] lg:left-[max(12rem,calc(50%-52rem))]">
			<Image src={tFreshBeats} alt={space.name} priority className="h-[10.67rem] w-auto lg:h-[11rem]" />
		</Heading>
		<Text className={cn(display, "absolute top-[26.9rem] left-[2.4rem] w-[18.4rem] text-[1.6rem] leading-[2.4rem] font-medium lg:top-[35.3rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[40rem]")}>{space.intro}</Text>
		<Image src={logos} alt="Sprite® × Lollapalooza India" className="absolute top-[42.3rem] left-[2.4rem] h-[6.22rem] w-auto lg:top-[45.5rem] lg:left-[max(12rem,calc(50%-52rem))] lg:h-[9rem]" />

		{/* Event ticket stub. */}
		<div className="absolute top-[52.3rem] left-[2.1rem] h-[11.4rem] w-[35rem] text-sprite-ink lg:top-[59rem] lg:left-[max(12rem,calc(50%-52rem))]">
			<Image src={stub} alt="" className="absolute top-[-0.9rem] left-[-1.9rem] h-[15.24rem] w-[38.81rem] max-w-none" />
			<div className="absolute top-[1.9rem] left-[2.2rem] flex flex-col">
				<Text className={cn(label, "font-bold")}>{space.event.label}</Text>
				<Text className="mt-[0.4rem] font-aktiv text-[2rem] leading-[2.4rem] font-bold uppercase">{space.event.dates}</Text>
				<Text className="mt-[0.2rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-medium">{space.event.venue}</Text>
			</div>
			<div className="absolute top-[3.5rem] left-[26.2rem] flex w-[8.6rem] flex-col items-center">
				<Text Tag="span" className="font-aktiv text-[3.2rem] leading-[3.6rem] font-bold">
					<SpaceCountdown until={space.event.startsOn} />
				</Text>
				<Text Tag="span" className="font-aktiv text-[1rem] leading-[1.2rem] font-black tracking-[0.04em] uppercase">
					Days to go
				</Text>
			</div>
		</div>

		<SpaceTabs tabs={tabs} className="absolute top-[64.6rem] left-[2.4rem] lg:top-[72rem] lg:left-[max(12rem,calc(50%-52rem))]" />
		<span aria-hidden className="absolute top-[64.5rem] left-[34.5rem] flex animate-bob lg:hidden flex-col items-center text-white motion-reduce:animate-none">
			<Icon name="chevron-down" className="size-[2.4rem]" />
			<Icon name="chevron-down" className="-mt-[1rem] size-[2.4rem] opacity-65" />
			<Icon name="chevron-down" className="-mt-[1rem] size-[2.4rem] opacity-35" />
		</span>

		{/* Up for grabs. */}
		<section id="drops" aria-label="Up for grabs" className="absolute top-[72.7rem] inset-x-0 scroll-mt-[8rem] lg:top-[80rem] lg:scroll-mt-[16rem]">
			<Heading Tag="h2" className="absolute top-[2.52rem] left-[2.49rem] z-10 lg:top-[8rem] lg:left-[max(12rem,calc(50%-52rem))]">
				<Image src={tUpForGrabs} alt="Up for grabs" className="h-[2.96rem] w-auto lg:h-[4rem]" />
			</Heading>
			<Text className={cn(label, "absolute top-[3.1rem] right-[2.4rem] z-10 text-white lg:top-[9.2rem] lg:right-[max(12rem,calc(50%-52rem))]")}>{space.drops.length} live</Text>
			<SpaceDrops drops={space.drops} className="lg:absolute lg:top-[16rem] lg:left-[max(12rem,calc(50%-52rem))] lg:right-[max(12rem,calc(50%-52rem))]" />
		</section>

		{/* Fresh Tap divider. */}
		<Image src={divider} alt="" className="absolute top-[132.4rem] left-0 h-[4.4rem] w-[39.3rem] max-w-none lg:hidden" />
		<div aria-hidden className="absolute top-[152rem] left-0 hidden h-[5.5rem] w-full bg-[length:auto_100%] bg-repeat-x lg:block" style={{ backgroundImage: `url(${divider.src})` }} />

		{/* Play: Fresh Tap. */}
		<section id="fresh-tap" aria-labelledby="fresh-tap-title" className="absolute top-[141rem] inset-x-0 h-[72.4rem] scroll-mt-[8rem] lg:top-[157.5rem] lg:h-[76rem] lg:scroll-mt-[16rem]">
			<Heading Tag="h2" id="fresh-tap-title" className="absolute top-[0.07rem] left-[7.45rem] lg:top-[18rem] lg:left-[max(12rem,calc(50%-52rem))]">
				<Image src={tFreshTap} alt="Fresh Tap" className="h-[6.76rem] w-auto lg:h-[8rem]" />
			</Heading>
			<Text className={cn(display, "absolute top-[5.6rem] left-[2.4rem] w-[34.5rem] text-center text-[1.6rem] leading-[2.4rem] font-medium lg:top-[28.5rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[45rem] lg:text-left")}>{space.play.body}</Text>
			<Image src={stage} alt="Fresh Tap on a phone: tap the bubbles that match the rule" sizes="47rem" className="absolute top-[12.8rem] left-[2.4rem] h-[40rem] w-[34.5rem] lg:top-[11rem] lg:left-auto lg:right-[max(12rem,calc(50%-52rem))] lg:h-[53.7rem] lg:w-[46.3rem]" />
			<span aria-hidden className="absolute top-[54.8rem] left-[2.4rem] h-[0.1rem] w-[34.5rem] bg-white/20 lg:hidden" />
			<ol className="absolute top-[56.4rem] left-[2.4rem] flex w-[34.5rem] gap-[0.6rem] lg:top-[38.5rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[42rem] lg:gap-[2.4rem]">
				{space.play.steps.map((step, i) => (
					<li key={step} className="flex flex-1 flex-col items-center gap-[0.6rem] lg:items-start">
						<Image src={numbers[i]} alt="" className="h-[2.4rem] w-auto" />
						<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-bold text-white">{step}</Text>
					</li>
				))}
			</ol>
			<Link
				href={space.play.href}
				className="absolute top-[64.8rem] left-[2.4rem] flex h-[5.2rem] w-[34.5rem] items-center justify-center rounded-full lg:top-[50rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[30rem] bg-sprite-green font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase shadow-[0_0.8rem_2rem_rgba(0,38,13,0.35)]"
			>
				Play Fresh Tap
			</Link>
		</section>

		{/* From the crowd: still photos for now. */}
		{space.crowd.length > 0 && (
			<section aria-labelledby="crowd-title" className="absolute top-[218.2rem] inset-x-0 lg:top-[241rem]">
				<Heading Tag="h2" id="crowd-title" className="absolute top-[0.62rem] left-[2.27rem] lg:left-[max(12rem,calc(50%-52rem))]">
					<Image src={tFromTheCrowd} alt="From the crowd" className="h-[2.34rem] w-auto lg:h-[3.4rem]" />
				</Heading>
				<ul className="absolute top-[6.4rem] left-[2.4rem] grid w-[34.5rem] grid-cols-2 gap-x-[0.9rem] gap-y-[1.6rem] lg:top-[8.5rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[min(104rem,calc(100%-24rem))] lg:grid-cols-[43rem_1fr_1fr] lg:gap-x-[1.6rem]">
					{space.crowd.map((post, i) => (
						<li key={post.title} className={cn("relative overflow-hidden rounded-[2rem]", i === 0 ? "col-span-2 h-[30rem]" : "h-[22rem]", "lg:col-span-1 lg:h-[37.5rem]")}>
							<Image src={post.image} alt="" sizes={i === 0 ? "34.5rem" : "16.8rem"} className="size-full object-cover" />
							<span className="absolute inset-x-0 bottom-0 h-[12rem] bg-linear-to-b from-black/0 to-black/70" />
							<div className="absolute right-[1.2rem] bottom-[1.2rem] left-[1.2rem] flex flex-col font-aktiv text-white">
								<Text className={cn("text-[1.4rem] leading-[1.8rem] font-bold", i === 0 && "w-[14.2rem]")}>{post.title}</Text>
								<Text className="text-[1.2rem] leading-[1.6rem] font-medium opacity-85">{post.by}</Text>
							</div>
						</li>
					))}
				</ul>
			</section>
		)}

		{/* Know before you go. */}
		<section id="info" aria-labelledby="info-title" className="absolute top-[281.4rem] inset-x-0 scroll-mt-[8rem] lg:top-[305rem] lg:scroll-mt-[16rem]">
			<Heading Tag="h2" id="info-title" className="absolute top-[0.59rem] left-[2.27rem] lg:left-[max(12rem,calc(50%-52rem))]">
				<Image src={tKnowBefore} alt="Know before you go" className="h-[2.96rem] w-auto lg:h-[4rem]" />
			</Heading>
			<dl className="absolute top-[5.6rem] left-[2.4rem] flex w-[34.5rem] flex-col lg:top-[7rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[min(104rem,calc(100%-24rem))] lg:flex-row lg:gap-[4rem]">
				{space.info.map((row) => (
					<div key={row.label} className="flex flex-col gap-[0.4rem] border-b border-white/20 py-[1.6rem] last:border-b-0 lg:flex-1 lg:border-b-0">
						<dt>
							<Text Tag="span" className={cn(label, "text-sprite-yellow")}>
								{row.label}
							</Text>
						</dt>
						<dd>
							<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-white">
								{row.value}
							</Text>
						</dd>
					</div>
				))}
			</dl>
		</section>
	</div>
);

export default SpaceBeats;
