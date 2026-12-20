import Image, { type StaticImageData } from "next/image";
import { useId, type ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const chevron = asset("/profile2/ic-chevron-down.svg");
const frostBr = asset("/profile2/frost-br.png");
const frostTl = asset("/profile2/frost-tl.png");

type ProfileAccordionProps = {
	className?: string;
	icon: StaticImageData;
	title: string;
	subtitle: string;
	open: boolean;
	onToggle: () => void;
	children: ReactNode;
};

/** White card with frost corners (Figma accordion/… in 3805:27888): icon disc, title, subtitle and chevron, then the
 * body under a divider. */
const ProfileAccordion = ({ className, icon, title, subtitle, open, onToggle, children }: ProfileAccordionProps) => {
	const bodyId = useId();

	// relative: a closed panel's sr-only inputs (absolute) are clipped here instead of stretching the screen.
	return (
		<div
			className={cn(
				"relative flex w-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_0.8rem_2rem_rgba(0,77,31,0.1)]",
				className,
			)}
		>
			<Image src={frostTl} alt="" className="pointer-events-none absolute top-0 left-0 h-[6.4rem] w-[5.6rem] opacity-85" />
			<Image src={frostBr} alt="" className="pointer-events-none absolute top-[2.5rem] right-0 h-[5.1rem] w-[4.5rem] opacity-60" />

			<button
				type="button"
				aria-expanded={open}
				aria-controls={bodyId}
				onClick={onToggle}
				className="relative flex w-full items-center gap-[1.2rem] p-[1.6rem] text-left"
			>
				<span className="flex size-[4.4rem] shrink-0 items-center justify-center rounded-full bg-profile-green/12">
					<Image src={icon} alt="" className="size-[2.4rem]" />
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-[0.4rem]">
					<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2rem] font-bold tracking-[-0.02em] text-profile-ink">
						{title}
					</Text>
					<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium tracking-[-0.02em] text-profile-ink/80">
						{subtitle}
					</Text>
				</span>
				<Image src={chevron} alt="" className={cn("size-[2rem] transition-transform duration-300", open && "rotate-180")} />
			</button>

			{/* Height animates with the grid-rows 0fr → 1fr trick. */}
			<div
				id={bodyId}
				inert={!open}
				className={cn("relative grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
			>
				<div className="min-h-0 overflow-hidden">
					<div className="flex flex-col gap-[1.6rem] px-[1.6rem] pb-[2rem]">
						<div className="h-px bg-profile-ink/12" />
						{children}
					</div>
				</div>
			</div>
		</div>
	);
};

export default ProfileAccordion;
