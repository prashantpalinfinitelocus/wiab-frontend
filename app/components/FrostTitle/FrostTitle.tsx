"use client";

import Image, { type StaticImageData } from "next/image";

import { useCloseRoute } from "@/app/lib/useCloseRoute";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";

type FrostTitleProps = {
	/** The heading in the display face (Refraktiv), a Figma export at 3x. */
	src: StaticImageData;
	alt: string;
	/** Show the round white back button. */
	back?: boolean;
	className?: string;
};

/** Page header of the inner pages (Figma "page header", e.g. H1 3567:5074): a white back button that goes where you
 * came from (home if this was the first page) and the display heading in white. */
const FrostTitle = ({ src, alt, back = false, className }: FrostTitleProps) => {
	const goBack = useCloseRoute();

	return (
		<div className={cn("flex min-h-[4rem] items-center gap-[1.2rem]", className)}>
			{back && (
				<button
					type="button"
					aria-label="Back"
					onClick={goBack}
					className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-white text-sprite-ink shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]"
				>
					<Icon name="chevron-left" className="size-[2rem]" />
				</button>
			)}
			<Heading Tag="h1" className="min-w-0">
				<Image src={src} alt={alt} priority style={{ height: `${src.height / 30}rem` }} className="w-auto max-w-full object-contain object-left" />
			</Heading>
		</div>
	);
};

export default FrostTitle;
