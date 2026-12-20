import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import { asset } from "@/app/lib/assets";

const plateGreen = asset("/auth/plate-green.webp");

type Close = { href: string } | { onClick: () => void; disabled?: boolean };

type AuthCardProps = {
	/** The round close button in the top-right corner; `false` hides it. Defaults to leaving the flow for home. */
	close?: Close | false;
	/** The white sparkles around the login / OTP sheets. */
	sparkles?: boolean;
	className?: string;
	children: ReactNode;
};

const closeClassName =
	"absolute top-[1.6rem] right-[1.6rem] z-10 flex size-[4rem] items-center justify-center rounded-full bg-auth-ink/6 text-green-ink";

// MW/Sparkle cores around the 343 × 270 login sheet (Figma 3466:212782 …), placed from the nearest edges.
const sparkleDots = [
	"top-[-0.4rem] left-[4.9rem] size-[0.5rem]",
	"top-[5.6rem] right-0 size-[0.7rem]",
	"top-[16.1rem] left-[-0.7rem] size-[0.3rem]",
	"bottom-[4.3rem] left-[2.7rem] size-[0.8rem]",
	"bottom-[3.2rem] left-[25.3rem] size-[0.6rem]",
];

/** A sheet title: Refraktiv 700 italic 24/28, which the app doesn't ship, so the Figma glyphs are outlined in an SVG
 * (cap height 18) whose alt text is the heading's name. */
export const AuthTitle = ({ src, alt, id, className }: { src: StaticImageData; alt: string; id?: string; className?: string }) => (
	<Heading Tag="h1" id={id} className={cn("flex h-[2.8rem] items-center justify-center", className)}>
		<Image src={src} alt={alt} className="h-[1.8rem] w-auto" />
	</Heading>
);

/** Auth sheet (Figma Auth / Login (blue frost), 3466:212757): a white 343-wide card, radius 10, on two tilted plates,
 * Sprite® green condensation and Sprite® yellow, that follow its height. */
const AuthCard = ({ close = { href: "/" }, sparkles = false, className, children }: AuthCardProps) => (
	<div className="relative w-[34.3rem] max-w-full lg:w-[56rem]">
		<div
			aria-hidden
			className="absolute inset-0 translate-x-[0.4rem] translate-y-[1rem] -rotate-[2.9deg] rounded-[1rem] bg-auth-plate shadow-[0_0.8rem_2rem_rgba(0,31,10,0.3)]"
		/>
		<div
			aria-hidden
			className="absolute inset-0 -translate-x-[0.5rem] translate-y-[0.6rem] rotate-[3deg] overflow-hidden rounded-[1rem] shadow-[0_0.8rem_2rem_rgba(0,31,10,0.3)]"
		>
			<Image src={plateGreen} alt="" fill sizes="36rem" className="object-cover" />
		</div>
		<div
			className={cn(
				"relative rounded-[1rem] bg-white px-[1.6rem] pt-[6.8rem] pb-[1.6rem] shadow-[0_2rem_4rem_rgba(0,31,51,0.35)] lg:rounded-[2.4rem] lg:px-[3.2rem] lg:pb-[3.2rem]",
				className,
			)}
		>
			{children}
			{close &&
				("href" in close ? (
					<Link href={close.href} aria-label="Close" className={closeClassName}>
						<Icon name="close" className="size-[2rem]" />
					</Link>
				) : (
					<button type="button" aria-label="Close" onClick={close.onClick} disabled={close.disabled} className={closeClassName}>
						<Icon name="close" className="size-[2rem]" />
					</button>
				))}
		</div>
		{sparkles &&
			sparkleDots.map((dot) => (
				<span key={dot} aria-hidden className={cn("pointer-events-none absolute rounded-full bg-white", dot)} />
			))}
	</div>
);

export default AuthCard;
