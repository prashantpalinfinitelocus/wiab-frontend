import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const rewardsTitle = asset("/home3/t-rewards.webp");

export type Reward = { name: string; image: StaticImageData };

type HomeRewardsProps = {
	rewards: Reward[];
	/** Where the Rewards tab leads. */
	href: string;
	/** Seconds for one loop of the ticker. */
	seconds?: number;
	className?: string;
};

/** Rewards ticker (Figma D1 3468:10357, tab 3615:10091): a yellow strip of the prizes scrolling left forever, with a
 * Rewards tab fused on top. The track holds the prizes twice and moves by half its width. */
const HomeRewards = ({ rewards, href, seconds = 24, className }: HomeRewardsProps) => {
	const run = (copy: number) => (
		<ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-[2.4rem] pr-[2.4rem]">
			{rewards.map((reward) => (
				<li key={reward.name} className="flex shrink-0 items-center gap-[1rem]">
					<Image src={reward.image} alt="" sizes="3.8rem" className="h-[4.2rem] w-auto" />
					<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[2rem] font-bold whitespace-nowrap text-sprite-ink uppercase">
						{reward.name}
					</Text>
				</li>
			))}
		</ul>
	);

	return (
		<section aria-label="Rewards up for grabs" className={cn("relative", className)}>
			<Link
				href={href}
				className="absolute right-[1.8rem] bottom-full flex h-[2.6rem] items-center gap-[0.6rem] rounded-t-[1rem] lg:right-[max(14.4rem,calc(50%-49.6rem))] lg:h-[3.3rem] lg:px-[1.6rem] bg-sprite-yellow pt-[0.4rem] pr-[1.4rem] pb-[0.2rem] pl-[1.4rem] text-sprite-ink"
			>
				<Icon name="gift" className="size-[1.6rem]" />
				<Image src={rewardsTitle} alt="Rewards" className="h-[1.17rem] w-auto lg:h-[1.6rem]" />
			</Link>
			<div className="flex h-[5.6rem] items-center overflow-hidden bg-sprite-yellow pl-[1.6rem] lg:h-[6.6rem]">
				<div className="flex w-max animate-ticker motion-reduce:animate-none" style={{ animationDuration: `${seconds}s` }}>
					{run(0)}
					{run(1)}
				</div>
			</div>
		</section>
	);
};

export default HomeRewards;
