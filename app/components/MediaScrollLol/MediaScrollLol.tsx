"use client";

import Image from "next/image";
import { useState } from "react";

import MediaVideo, { type MediaVideoItem } from "@/app/components/MediaVideo/MediaVideo";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const bottleIcon = asset("/media/bottle-icon.svg");
const playSmall = asset("/media/play-small.svg");

export type LolVideo = MediaVideoItem & {
	/** Second caption line (language / cast). */
	subtitle: string;
};

type MediaScrollLolProps = {
	videos: LolVideo[];
	className?: string;
};

/** "Scroll & LOL" (Figma 684:3279): sideways row of portrait clips; SEE ALL wraps them into a grid. */
const MediaScrollLol = ({ videos, className }: MediaScrollLolProps) => {
	const [showAll, setShowAll] = useState(false);

	return (
		<section className={cn("flex flex-col gap-[1.2rem]", className)}>
			<div className="flex items-center justify-between pr-[2.8rem] pl-[2rem]">
				<Heading Tag="h2" className="text-[1.6rem] leading-[2rem] font-medium whitespace-nowrap text-black">
					SCROLL &amp; LOL
				</Heading>
				<button
					type="button"
					aria-expanded={showAll}
					onClick={() => setShowAll((v) => !v)}
					className="text-[1.2rem] leading-[1.6rem] font-bold whitespace-nowrap text-green"
				>
					{showAll ? "SEE LESS" : "SEE ALL"}
				</button>
			</div>
			<ul
				className={cn(
					"flex gap-[2rem] px-[2rem]",
					showAll ? "flex-wrap" : "snap-x snap-mandatory scroll-px-[2rem] overflow-x-auto [scrollbar-width:none]",
				)}
			>
				{videos.map((video) => (
					<li
						key={video.id}
						className="relative h-[24.1rem] w-[13.6rem] shrink-0 snap-start overflow-clip rounded-[1rem]"
					>
						<MediaVideo
							video={video}
							playIcon={playSmall}
							playClassName="top-[10.844rem] left-[5.644rem] size-[2.3125rem]"
							sizes="13.6rem"
						/>
						<div
							aria-hidden
							className="pointer-events-none absolute inset-x-0 bottom-0 h-[5rem] bg-[linear-gradient(182.13deg,rgba(0,0,0,0)_11.19%,#000_95.94%)]"
						/>
						<div className="pointer-events-none absolute bottom-[1rem] left-[1rem] flex h-[2.7rem] w-[11.9rem] items-center gap-[0.4rem]">
							<span className="relative h-[2.4rem] w-[1.4rem] shrink-0">
								<Image src={bottleIcon} alt="" className="absolute top-[5%] left-[8.33%] h-[92.3%] w-[83.34%]" />
							</span>
							<Text className="min-w-0 flex-1 text-[1rem] leading-[1.4rem] font-medium text-white">
								<span className="block">{video.title}</span>
								<span className="block">{video.subtitle}</span>
							</Text>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
};

export default MediaScrollLol;
