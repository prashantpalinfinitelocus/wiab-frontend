import Image from "next/image";

import HeaderToneWhileVisible from "@/app/components/HeaderToneWhileVisible/HeaderToneWhileVisible";
import HomeRewards, { type Reward } from "@/app/components/HomeRewards/HomeRewards";
import HomeTasks, { type DailyTask } from "@/app/components/HomeTasks/HomeTasks";
import HomeZones, { type Zone } from "@/app/components/HomeZones/HomeZones";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const condensation = asset("/home3/d1-condensation.webp");
const skyAndIce = asset("/home3/d1-sky.webp");
const freshnessZones = asset("/home3/t-freshness-zones.webp");

type HomeWelcomeProps = {
	/** The player's first name; without one the greeting is just "Welcome back." */
	name?: string;
	/** A guest is welcomed to Sprite® rather than back. */
	guest?: boolean;
	rewards: Reward[];
	rewardsHref: string;
	zones: Zone[];
	tasks: DailyTask[];
	className?: string;
};

/** Welcome back (Figma D1 3468:10291, D1b 3676:8011): the home's first screen under the hero, for guests and players
 * alike. Greeting, the rewards ticker,
 * the Freshness Zones cans and the daily tasks, over Sprite green condensation fading into sky and ice. Positions are
 * design px from the top of the page (below the status bar), 1rem = 10px. The page ends here, so the section runs on
 * under the floating bottom nav (7.2rem) and the tasks card stops 1.9rem above it, as in Figma D1b.
 * Desktop (Figma Web · D1 4229:34358): the greeting and the Freshness Zones in the 1040 column's left, the tasks as
 * one card under them, the cans on the right and the ticker edge to edge. */
const HomeWelcome = ({ name, guest, rewards, rewardsHref, zones, tasks, className }: HomeWelcomeProps) => (
	<section aria-labelledby="welcome" className={cn("relative h-[83.8rem] shrink-0 overflow-hidden bg-sprite-green lg:h-[80rem]", className)}>
		<HeaderToneWhileVisible tone="white" />
		<Image src={condensation} alt="" priority sizes="68rem" className="absolute top-[-5.4rem] left-[-3.5rem] size-[67.46rem] max-w-none lg:top-[-52.8rem] lg:left-1/2 lg:size-auto lg:w-[max(152.8rem,100%)] lg:-translate-x-1/2" />
		<div aria-hidden className="absolute top-[47.2rem] left-[-10.3rem] h-[56.4rem] w-[60rem] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_30%)] lg:hidden">
			<Image src={skyAndIce} alt="" sizes="60rem" className="absolute top-[-18.6rem] left-0 h-[56.4rem] w-[60rem] max-w-none" />
		</div>

		<Heading
			Tag="h1"
			id="welcome"
			className="absolute top-[7.4rem] left-[2.4rem] w-[34.5rem] truncate font-aktiv text-[2.4rem] leading-[3.2rem] font-black tracking-[-0.01em] text-white italic lg:top-[18rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[60rem] lg:text-[2.8rem] lg:leading-[3.7rem]"
		>
			{guest ? "Welcome to Sprite®." : name ? `Welcome back, ${name}.` : "Welcome back."}
		</Heading>

		<HomeRewards rewards={rewards} href={rewardsHref} className="absolute inset-x-0 top-[12.1rem] lg:top-[24.5rem]" />

		<Heading Tag="h2" className="absolute top-[19.52rem] left-[2.27rem] lg:top-[35.6rem] lg:left-[max(12rem,calc(50%-52rem))]">
			<Image src={freshnessZones} alt="Freshness Zones" className="h-[2.34rem] w-auto lg:h-[3.2rem]" />
		</Heading>
		<Text className="absolute top-[22.9rem] left-[2.4rem] w-[34.5rem] font-aktiv text-[1.4rem] leading-[2rem] font-medium text-white [text-shadow:0_0.2rem_1.2rem_rgba(0,26,102,0.45)] lg:top-[40.4rem] lg:left-[max(12rem,calc(50%-52rem))] lg:w-[48rem]">
			Every zone opens with the code under a Sprite® can.
		</Text>
		<HomeZones zones={zones} className="absolute inset-x-0 top-[21.4rem] lg:top-[28rem] lg:right-[max(12rem,calc(50%-52rem))] lg:left-auto lg:w-[44rem]" />

		<HomeTasks tasks={tasks} className="absolute inset-x-0 top-[62.8rem] lg:top-[46.4rem] lg:left-[max(12rem,calc(50%-52rem))] lg:right-auto lg:w-[48rem]" />
	</section>
);

export default HomeWelcome;
