import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const bottleDots = asset("/my-wins2/bottle-dots.svg");
const bottleDotsLit = asset("/my-wins2/bottle-dots-lit.svg");
const bottleGlass = asset("/my-wins2/bottle-glass.svg");
const bottleMask = asset("/my-wins2/bottle-mask.svg");
const headingDaily = asset("/my-wins2/h-daily-tasks.svg");
const headingFill = asset("/my-wins2/h-fill-the-bottle.svg");
const headingFirstWin = asset("/my-wins2/h-first-win.svg");
const headingRewards = asset("/my-wins2/h-fresh-rewards.svg");
const headingWins = asset("/my-wins2/h-my-wins.svg");
const gift = asset("/my-wins2/ic-gift.svg");
const condensation = asset("/my-wins2/plate-condensation.png");

export type Reward = { name: string; points: number; icon: StaticImageData };

export type DailyTask = { id: string; title: string; body: string; icon: StaticImageData; cta: string; href: string; todo: boolean };

type MyWinsContentProps = {
	className?: string;
	/** Chill Points earned in all. */
	points: number;
	/** Points that fill one bottle. */
	bottle: number;
	rewards: Reward[];
	tasks: DailyTask[];
	/** The leaderboard prizes list, under the heading. */
	prizes?: ReactNode;
};

const ink = "font-aktiv text-profile-ink";
const card = "rounded-[2rem] bg-white shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]";
const smallButton =
	"flex h-[3.6rem] w-[9.6rem] shrink-0 items-center justify-center rounded-full bg-profile-green font-aktiv text-[1.2rem] leading-[2.4rem] font-black text-white uppercase";

/** My wins (Figma 3466:229931 zero, 3762:336499 with points): the bottle filling with Chill Points, the rewards it has
 * unlocked and the daily tasks. */
const MyWinsContent = ({ className, points, bottle, rewards, tasks, prizes }: MyWinsContentProps) => {
	const inBottle = points >= bottle && points % bottle === 0 ? bottle : points % bottle;
	const unlocked = rewards.filter((r) => points >= r.points);
	const todo = tasks.filter((t) => t.todo).length;

	return (
		<section className={cn("flex flex-col gap-[2.4rem]", className)}>
			<Heading Tag="h1" className="flex h-[5.1rem] items-center">
				<Image src={headingWins} alt="My wins" priority className="h-[3.8rem] w-auto" />
			</Heading>

			{prizes}

			{/* Fill the bottle, on its yellow and condensation plates. Desktop (Figma Web · My wins 4246:42424): the bottle on
			    the left, the points, copy and button beside it. */}
			<div className="relative">
				<Image src={condensation} alt="" className="absolute top-[0.3rem] left-[-0.6rem] h-[40.8rem] w-[34.9rem] -rotate-1 rounded-[2rem] object-cover lg:h-full lg:w-full lg:-rotate-[0.4deg]" />
				<span aria-hidden className="absolute top-[0.4rem] left-0 h-[39.9rem] w-[35rem] rotate-[1.5deg] rounded-[2rem] bg-profile-yellow lg:h-full lg:w-full lg:rotate-[0.5deg]" />
				<div className={cn(card, "relative flex flex-col gap-[2rem] rounded-[2.4rem] px-[2rem] py-[2.4rem] lg:grid lg:grid-cols-[auto_1fr] lg:gap-x-[4rem] lg:gap-y-[1.6rem] lg:px-[4rem] lg:py-[3.2rem]")}>
					<div className="flex items-center gap-[2rem] lg:contents">
						<Bottle fill={inBottle / bottle} className="ml-[2.7rem] mr-[2.6rem] lg:row-span-3 lg:mx-[4rem]" />
						<div className="flex min-w-0 flex-1 flex-col gap-[0.8rem] lg:col-start-2 lg:self-end">
							<Heading Tag="h2">
								<Image src={headingFill} alt="Fill the bottle" className="h-auto w-[12.5rem] lg:w-[17rem]" />
							</Heading>
							<Text className={cn(ink, "flex items-baseline gap-[0.4rem]")}>
								<span className="text-[4.8rem] leading-[6rem] font-black text-profile-green italic">{points}</span>
								<span className="text-[1.6rem] leading-[2.8rem] font-bold whitespace-nowrap">CHILL POINTS</span>
							</Text>
						</div>
					</div>
					<Text className={cn(ink, "text-center text-[1.4rem] leading-[2rem] font-medium text-profile-ink/80 lg:col-start-2 lg:text-left")}>
						Every interaction and game adds Chill Points to your bottle, boosting your chances of winning rewards.
					</Text>
					<Link href="/how-to" className="flex h-[5.2rem] items-center justify-center rounded-full bg-profile-green font-aktiv text-[1.6rem] leading-[2.4rem] font-black text-white uppercase lg:col-start-2 lg:w-[30rem] lg:self-start">
						How to earn
					</Link>
				</div>
			</div>

			{/* Your Fresh Rewards. */}
			<div className={cn(card, "flex flex-col px-[1.6rem] py-[0.8rem]")}>
				<Heading Tag="h2" className="flex h-[4rem] items-center px-[0.8rem]">
					<Image src={headingRewards} alt="Your Fresh Rewards" className="h-[1.5rem] w-auto" />
				</Heading>
				<div className="h-px bg-profile-green/12" />
				{unlocked.length === 0 ? (
					<div className="flex flex-col items-center gap-[1.2rem] px-[0.4rem] pt-[2rem] pb-[2rem] text-center">
						<span className="flex size-[5.6rem] items-center justify-center rounded-full bg-profile-yellow">
							<Image src={gift} alt="" className="size-[2.8rem]" />
						</span>
						<Heading Tag="h3" className="flex h-[2.8rem] items-center">
							<Image src={headingFirstWin} alt="Your first win is on its way" className="h-[2.3rem] w-auto" />
						</Heading>
						<Text className={cn(ink, "text-[1.4rem] leading-[2rem] font-medium")}>
							No rewards unlocked yet. Every game you play fills your bottle and puts you in the next draw.
						</Text>
						<Link
							href="/fresh-tap"
							className="mt-[1.6rem] flex h-[5.2rem] w-full items-center justify-center rounded-full bg-profile-green font-aktiv text-[1.6rem] leading-[2.4rem] font-black text-white uppercase"
						>
							Play
						</Link>
					</div>
				) : (
					<ul className="flex flex-col divide-y divide-profile-green/12">
						{unlocked.map((reward) => (
							<li key={reward.name} className="flex min-h-[6.4rem] items-center gap-[1.2rem] px-[1.2rem] py-[1.2rem]">
								<Image src={reward.icon} alt="" className="h-auto w-[4rem] shrink-0" />
								<Text Tag="span" className={cn(ink, "min-w-0 flex-1 text-[1.6rem] leading-[2rem] font-bold")}>
									{reward.name}
								</Text>
								<Text Tag="span" className="rounded-full bg-profile-yellow px-[1rem] py-[0.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap text-profile-ink">
									Unlocked
								</Text>
							</li>
						))}
					</ul>
				)}
			</div>

			{/* Daily tasks: the tab fused to the card. */}
			<div className="flex flex-col">
				<div className="flex h-[3.6rem] items-center gap-[0.8rem] self-start rounded-t-[2rem] bg-white px-[1.6rem]">
					<Heading Tag="h2" className="flex h-[2.4rem] items-center">
						<Image src={headingDaily} alt="Daily tasks" className="h-[1.9rem] w-auto" />
					</Heading>
					{todo > 0 && (
						<Text Tag="span" className="rounded-full bg-profile-yellow px-[0.8rem] py-[0.2rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-ink">
							{todo} to do
						</Text>
					)}
				</div>
				<ul className={cn(card, "flex flex-col divide-y divide-profile-ink/10 rounded-tl-none px-[2rem] py-[0.8rem]")}>
					{tasks.map((task) => (
						<li key={task.id} className="flex min-h-[6.4rem] items-center gap-[1.2rem] py-[1.2rem]">
							<span className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-profile-yellow">
								<Image src={task.icon} alt="" className="size-[2.2rem]" />
							</span>
							<span className="flex min-w-0 flex-1 flex-col gap-[0.2rem]">
								<Text Tag="span" className={cn(ink, "text-[1.6rem] leading-[2rem] font-bold")}>
									{task.title}
								</Text>
								<Text Tag="span" className={cn(ink, "text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink/70")}>
									{task.body}
								</Text>
							</span>
							<Link href={task.href} className={smallButton}>
								{task.cta}
							</Link>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
};

/** The 750ml bottle (Figma my bottle): empty glass, the liquid (bottle-mask.svg, the glass outline filled solid) risen to `fill`, and the
 * dots on top. */
const Bottle = ({ fill, className }: { fill: number; className?: string }) => {
	const level = Math.max(0, Math.min(1, fill));
	return (
		<div
			role="img"
			aria-label={`Bottle ${Math.round(level * 100)}% full`}
			className={cn("relative h-[20.8rem] w-[5.9rem] shrink-0", className)}
		>
			<Image src={bottleGlass} alt="" className="absolute inset-0 size-full" />
			<div
				className="absolute inset-0 bg-profile-green transition-[clip-path] duration-700 ease-out"
				style={{
					maskImage: `url(${bottleMask.src})`,
					maskSize: "100% 100%",
					WebkitMaskImage: `url(${bottleMask.src})`,
					WebkitMaskSize: "100% 100%",
					clipPath: `inset(${(1 - level) * 100}% 0 0 0)`,
				}}
			/>
			<Image src={bottleDots} alt="" className="absolute inset-0 size-full" />
			{/* The dots under the liquid light up (Figma: "dots light up as it fills"). */}
			<Image
				src={bottleDotsLit}
				alt=""
				className="absolute inset-0 size-full transition-[clip-path] duration-700 ease-out"
				style={{ clipPath: `inset(${(1 - level) * 100}% 0 0 0)` }}
			/>
		</div>
	);
};

export default MyWinsContent;
