import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import AuthCard from "@/app/components/AuthCard/AuthCard";
import { AuthBackdrop } from "@/app/components/AuthOverlay/AuthOverlay";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const expiredTitle = asset("/auth/title-expired.svg");
const gameTitle = asset("/dialog/game.png");
const logoutTitle = asset("/dialog/logout.png");
const notFoundTitle = asset("/dialog/404.png");
const offlineTitle = asset("/dialog/offline.png");

/** The error states: display title (Refraktiv, not shipped: an outlined SVG at cap height 18, or an older Figma render
 * at 3x) and copy. `close` adds the round close button, leading there. */
export const statuses = {
	offline: { title: offlineTitle, alt: "You’re offline", body: "Reconnect to keep playing. We’ll pick up where you left off." },
	notFound: { title: notFoundTitle, alt: "Page not found", body: "This link may be old or mistyped.", close: "/" },
	game: { title: gameTitle, alt: "Game didn’t load", body: "Check your connection and try again. Your Chill Points are safe." },
	expired: {
		title: expiredTitle,
		alt: "Session expired",
		body: "For your safety you were logged out. Log in again with your mobile number.",
		close: "/",
		svg: true,
	},
	logout: {
		title: logoutTitle,
		alt: "Log out?",
		body: "Your points and wins stay safe. Log back in any time with your mobile number and an OTP.",
	},
} satisfies Record<string, { title: StaticImageData; alt: string; body: string; close?: string; svg?: boolean }>;

const button = "flex h-[4.8rem] w-full items-center justify-center rounded-full font-aktiv text-[1.6rem] leading-[2.08rem] font-bold uppercase";
/** Older shared button looks, still used by the referral sheets. */
export const primaryButton = cn(button, "bg-green text-white shadow-[0_0.4rem_1.2rem_rgba(31,77,153,0.25),inset_0_0.15rem_0_rgba(255,255,255,0.35)]");
export const secondaryButton = cn(button, "glass-card text-green-ink");

// Session expired (Figma 3612:7259): a green 48 pill, and a small green underlined text link for the way out.
const statusPrimary =
	"flex h-[4.8rem] w-full items-center justify-center rounded-[2.8rem] bg-auth-green font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase disabled:opacity-70";
const statusSecondary =
	"mx-auto font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-auth-green underline underline-offset-2 disabled:opacity-60";

/** A primary or secondary action: a link with `href`, else a button (`submit` inside a form). */
export const StatusAction = ({
	href,
	onClick,
	secondary,
	submit,
	disabled,
	children,
}: {
	href?: string;
	onClick?: () => void;
	secondary?: boolean;
	submit?: boolean;
	disabled?: boolean;
	children: ReactNode;
}) =>
	href ? (
		<Link href={href} className={secondary ? statusSecondary : statusPrimary}>
			{children}
		</Link>
	) : (
		<button type={submit ? "submit" : "button"} onClick={onClick} disabled={disabled} className={secondary ? statusSecondary : statusPrimary}>
			{children}
		</button>
	);

type StatusDialogProps = {
	status: keyof typeof statuses;
	/** StatusAction buttons. */
	children: ReactNode;
	className?: string;
};

/** Error popup (Figma Error / Session expired, 3466:240562; the other states follow it): the white auth sheet, radius
 * 16, on its yellow and green plates, over the frosted, fizzing page. */
const StatusDialog = ({ status, children, className }: StatusDialogProps) => {
	const s: (typeof statuses)[keyof typeof statuses] & { close?: string; svg?: boolean } = statuses[status];
	return (
		<div className={cn("fixed inset-0 z-50 mx-auto flex w-full items-center justify-center px-[2.4rem] md:max-w-[39rem] lg:max-w-none", className)}>
			<AuthBackdrop wash="opacity-75" />
			<div role="alertdialog" aria-modal="true" aria-label={s.alt} aria-describedby={`status-${status}`} className="relative w-[34.2rem] max-w-full lg:w-[56rem]">
				<AuthCard close={s.close ? { href: s.close } : false} className="flex flex-col items-center gap-[1.6rem] rounded-[1.6rem] px-[2.4rem] pb-[2.4rem] text-center">
					<Heading Tag="h1" className="flex min-h-[2.8rem] items-center justify-center">
						{s.svg ? (
							<Image src={s.title} alt={s.alt} className="h-[1.8rem] w-auto" />
						) : (
							<Image src={s.title} alt={s.alt} className="h-auto max-w-full" style={{ width: `${s.title.width / 30}rem` }} />
						)}
					</Heading>
					<Text id={`status-${status}`} className="max-w-[29.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-auth-ink">
						{s.body}
					</Text>
					<div className="flex w-full flex-col gap-[1.6rem]">{children}</div>
				</AuthCard>
			</div>
		</div>
	);
};

export default StatusDialog;
