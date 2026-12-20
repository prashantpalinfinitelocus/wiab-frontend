"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState } from "react";

import { cn } from "@/app/lib/utils";
import Icon, { type IconName } from "@/app/ui/Icon";
import Text from "@/app/ui/Text";

export type HomeBanner = {
	src: StaticImageData;
	alt: string;
	/** The image's position inside the card, where Figma crops it. */
	crop?: string;
	/** Without `href` the banner is just an image; an `https://` link leaves the site. */
	href?: string;
	/** The link is a server route (e.g. /go/jiab), not a page: render a plain <a> so next/link never prefetches it. */
	document?: boolean;
};

export type SocialLink = { label: string; icon: IconName; href: string };

type HomeBannersProps = {
	banners: HomeBanner[];
	/** Sprite's social pages, as a row under the banners. */
	socials?: SocialLink[];
	className?: string;
};

const cardClassName =
	"relative h-[14.1rem] w-[35.3rem] shrink-0 snap-center overflow-hidden rounded-[0.92rem] shadow-[0_0.46rem_0.46rem_0_rgba(0,0,0,0.25)]";

/** banners (Figma 2806:7953): one banner card at a time, swiped sideways, with dots. */
const HomeBanners = ({ banners, socials = [], className }: HomeBannersProps) => {
	const [current, setCurrent] = useState(0);

	return (
		<section aria-label="Banners" className={cn("flex shrink-0 flex-col items-center gap-[1.2rem] bg-white pt-[2.4rem] pb-[1.6rem]", className)}>
			<div
				className="flex w-full snap-x snap-mandatory gap-[1.2rem] overflow-x-auto px-[1.85rem] pb-[0.6rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				onScroll={(event) => {
					const el = event.currentTarget;
					setCurrent(Math.round(el.scrollLeft / (el.scrollWidth / banners.length)));
				}}
			>
				{banners.map((banner) => {
					const image = (
						<Image
							src={banner.src}
							alt={banner.alt}
							sizes="35.3rem"
							className={cn("absolute max-w-none", banner.crop ?? "inset-0 size-full object-cover")}
						/>
					);
					if (banner.href && (banner.document || banner.href.startsWith("http"))) {
						return (
							<a key={banner.alt} href={banner.href} className={cardClassName}>
								{image}
							</a>
						);
					}
					return banner.href ? (
						<Link key={banner.alt} href={banner.href} className={cardClassName}>
							{image}
						</Link>
					) : (
						<div key={banner.alt} className={cardClassName}>
							{image}
						</div>
					);
				})}
			</div>
			{/* Dots only when there is more than one banner to swipe to. */}
			<div aria-hidden className={cn("flex items-center gap-[0.2rem]", banners.length < 2 && "hidden")}>
				{banners.map((banner, i) => (
					<span
						key={banner.alt}
						className={cn("h-[0.4rem] rounded-full transition-all", i === current ? "w-[1rem] bg-[#009233]" : "w-[0.4rem] bg-green")}
					/>
				))}
			</div>
			{socials.length > 0 && (
				<nav aria-label="Sprite on social media" className="flex flex-col items-center gap-[0.8rem] pt-[0.8rem]">
					<Text className="font-aktiv text-[1.2rem] font-bold tracking-[0.06em] text-green-ink">FOLLOW SPRITE®</Text>
					<ul className="flex gap-[1.2rem]">
						{socials.map((s) => (
							<li key={s.label}>
								<a
									href={s.href}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={`Sprite on ${s.label}`}
									className="flex size-[4.4rem] items-center justify-center rounded-full bg-green text-white shadow-[0_0.3rem_0.8rem_rgba(10,77,38,0.25)] active:scale-95"
								>
									<Icon name={s.icon} className="size-[2.2rem]" />
								</a>
							</li>
						))}
					</ul>
				</nav>
			)}
		</section>
	);
};

export default HomeBanners;
