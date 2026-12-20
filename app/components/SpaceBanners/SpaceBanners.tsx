"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

import { cn } from "@/app/lib/utils";

export type SpaceBanner = { src: StaticImageData; alt: string; href?: string };

type SpaceBannersProps = {
	banners: SpaceBanner[];
	className?: string;
};

const art = "h-[18rem] w-[35rem] max-w-none rounded-[2.4rem] object-cover shadow-[0_1.2rem_3.2rem_-0.6rem_rgba(31,77,153,0.1)]";

/** Space banners: a swipeable row of 35 × 18rem banners that snap one at a time, with dots under them (the open one is
 * a pill). The first banner is the space's own; the others lead to the other spaces. */
const SpaceBanners = ({ banners, className }: SpaceBannersProps) => {
	const [active, setActive] = useState(0);
	const row = useRef<HTMLUListElement>(null);

	const onScroll = () => {
		const el = row.current;
		if (!el) return;
		setActive(Math.round(el.scrollLeft / el.clientWidth));
	};

	return (
		<section aria-label="Banners" className={cn("flex flex-col items-center gap-[0.8rem]", className)}>
			<ul
				ref={row}
				onScroll={onScroll}
				className="flex w-[35rem] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{banners.map((banner, i) => (
					<li key={banner.alt} className="w-[35rem] shrink-0 snap-center pb-[0.4rem]">
						{banner.href ? (
							<Link href={banner.href}>
								<Image src={banner.src} alt={banner.alt} sizes="35rem" className={art} />
							</Link>
						) : (
							<Image src={banner.src} alt={banner.alt} priority={i === 0} sizes="35rem" className={art} />
						)}
					</li>
				))}
			</ul>
			{banners.length > 1 && (
				<div aria-hidden className="flex gap-[0.6rem]">
					{banners.map((banner, i) => (
						<span
							key={banner.alt}
							className={cn("h-[0.6rem] rounded-[0.3rem] transition-all duration-400", i === active ? "w-[2rem] bg-green-ink" : "w-[0.6rem] bg-green-ink/25")}
						/>
					))}
				</div>
			)}
		</section>
	);
};

export default SpaceBanners;
