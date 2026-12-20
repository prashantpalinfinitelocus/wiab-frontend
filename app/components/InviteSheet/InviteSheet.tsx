"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import { asset } from "@/app/lib/assets";

const back = asset("/profile2/ic-back.svg");
const condensation = asset("/profile2/plate-condensation.png");

type InviteSheetProps = {
	className?: string;
	open: boolean;
	onClose: () => void;
	/** The white display heading, exported from Figma as art. */
	heading: { src: StaticImageData; alt: string; id: string };
	/** Copy between the heading and the card (Have an invite code?). */
	intro?: ReactNode;
	children: ReactNode;
};

/** Invite friends / Have an invite code? (Figma 3773:23343, 3773:25466) over Profile: the back button and display
 * heading, then the white card on its yellow and condensation plates. Escape, back or the scrim closes it. */
const InviteSheet = ({ className, open, onClose, heading, intro, children }: InviteSheetProps) => {
	const sheetRef = useRef<HTMLDivElement>(null);
	const onCloseRef = useRef(onClose);
	useEffect(() => {
		onCloseRef.current = onClose;
	});

	useEffect(() => {
		if (!open) return;
		sheetRef.current?.focus();
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onCloseRef.current();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open]);

	return (
		<div
			inert={!open}
			className={cn(
				"fixed inset-0 z-50 mx-auto w-full overflow-y-auto overscroll-contain transition-[opacity,visibility] duration-200 ease-out md:max-w-[39rem] lg:max-w-none",
				open ? "visible opacity-100" : "invisible opacity-0",
			)}
		>
			<div aria-hidden className="fixed inset-0 mx-auto bg-frost-blue/90 backdrop-blur-[0.8rem] md:max-w-[39rem] lg:max-w-none" onClick={onClose} />
			<div
				ref={sheetRef}
				role="dialog"
				aria-modal="true"
				aria-labelledby={heading.id}
				tabIndex={-1}
				className={cn("relative flex flex-col gap-[1.6rem] px-[2.4rem] pt-[7.2rem] pb-[4rem] outline-none lg:mx-auto lg:max-w-[64rem] lg:pt-[16rem]", className)}
			>
				<div className="flex items-center gap-[1.2rem]">
					<button type="button" aria-label="Back" onClick={onClose} className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-white">
						<Image src={back} alt="" className="size-[2rem]" />
					</button>
					<Heading Tag="h2" id={heading.id} className="flex h-[3.6rem] min-w-0 items-center">
						<Image src={heading.src} alt={heading.alt} className="h-[2.4rem] w-auto max-w-full" />
					</Heading>
				</div>
				{intro}
				<div className="relative">
					<span aria-hidden className="absolute inset-x-[-0.2rem] top-[0.4rem] -bottom-[1.2rem] rotate-[-1.5deg] rounded-[2rem] bg-profile-yellow" />
					<Image src={condensation} alt="" className="absolute top-[0.3rem] left-[-0.3rem] size-full rotate-[1.5deg] rounded-[2rem] object-cover" />
					<div className="relative flex flex-col gap-[1.2rem] rounded-[2.4rem] bg-white px-[1.6rem] py-[2.4rem]">{children}</div>
				</div>
			</div>
		</div>
	);
};

export default InviteSheet;
