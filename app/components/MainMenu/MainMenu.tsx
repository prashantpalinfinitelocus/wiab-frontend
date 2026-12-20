"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import CrownCoin from "@/app/components/CrownCoin/CrownCoin";
import LanguagePicker from "@/app/components/LanguagePicker/LanguagePicker";
import { VegMark } from "@/app/components/LegalStrip/LegalStrip";
import MenuContactDialog from "@/app/components/MenuContactDialog/MenuContactDialog";
import MenuLogoutDialog from "@/app/components/MenuLogoutDialog/MenuLogoutDialog";
import PlateCard from "@/app/components/PlateCard/PlateCard";
import { logout } from "@/app/lib/logout";
import { usePrefetch } from "@/app/lib/usePrefetch";
import { cn } from "@/app/lib/utils";
import Icon, { type IconName } from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const frostBg = asset("/chrome/frost-bg.webp");
const frostSoft = asset("/chrome/frost-soft.webp");
const iceCube = asset("/chrome/ice-cube.webp");
const logoWhite = asset("/chrome/sprite-logo-white.png");
const loginTitle = asset("/chrome/t-log-in-explore.png");

type MainMenuProps = {
	/** Chill Points on the profile card. */
	points?: number;
	/** The player's name on the profile card. */
	handle?: string;
	/** The player's mobile number (10 digits) on the profile card. */
	mobile?: string;
	open: boolean;
	onClose: () => void;
	/** "Shop now": the header opens its Buy now tray. */
	onShopNow?: () => void;
	/** Profile card and Log out when signed in, the Log in card when not; unknown (API down) shows the profile card
	 * without Log out. */
	signedIn?: boolean;
};

type Experience = { title: string; subtitle: string; href: string; icon: IconName };

// Experiences, expanded (Figma M1b 3782:24703 / M2b 3782:27657).
const experiences: Experience[] = [
	{ title: "Fresh Beats", subtitle: "Sprite® x Lolla", href: "/spaces/fresh-beats", icon: "music" },
	{ title: "Fresh Tap", subtitle: "Mini games", href: "/games", icon: "gamepad" },
];

const PROFILE = "/my-wins/profile";

// The same channels as the home page (and Joke in a Bottle).
const socials: { label: string; href: string; icon: IconName }[] = [
	{ label: "Sprite® on Facebook", href: "https://www.facebook.com/SpriteIndia", icon: "facebook" },
	{ label: "Sprite® on Instagram", href: "https://www.instagram.com/sprite", icon: "instagram" },
	{ label: "Sprite® on YouTube", href: "https://www.youtube.com/sprite", icon: "youtube" },
];

const rowText = "font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-sprite-ink";
const cardShadow = "shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]";

const IconDisc = ({ icon, className }: { icon: IconName; className?: string }) => (
	<span className={cn("flex size-[3.2rem] shrink-0 items-center justify-center rounded-full bg-sprite-green/12 text-sprite-ink", className)}>
		<Icon name={icon} className="size-[2rem]" />
	</span>
);

type RowProps = { icon: IconName; label: string; href?: string; onClick?: () => void; chevron?: boolean; children?: ReactNode };

/** A menu list row (Figma "row / …"): icon disc, label, chevron. A link when it has `href`, else a button. */
const Row = ({ icon, label, href, onClick, chevron = true }: RowProps) => {
	const content = (
		<>
			<IconDisc icon={icon} />
			<Text Tag="span" className={cn(rowText, "min-w-0 flex-1")}>
				{label}
			</Text>
			{chevron && <Icon name="chevron-right" className="size-[2rem] text-sprite-ink" />}
		</>
	);
	const className = "flex h-[4.8rem] w-full items-center gap-[1.2rem] text-left";
	return href ? (
		<Link href={href} onClick={onClick} className={className}>
			{content}
		</Link>
	) : (
		<button type="button" onClick={onClick} className={className}>
			{content}
		</button>
	);
};

/** Menu drawer (Figma 3781:25131; M1 3567:4767 signed in, M2 3567:4918 guest, M1b/M2b Experiences open): slides in
 * from the left over the dimmed page with the profile or log in card, Invite friends, the menu list and the footer.
 * Log out (M3) and Contact us (M4) open as pop-ups over it. */
const MainMenu = ({ open, onClose, onShopNow, signedIn, points, handle, mobile }: MainMenuProps) => {
	const pathname = usePathname();
	const experiencesId = useId();
	const [experiencesOpen, setExperiencesOpen] = useState(false);
	const [logoutOpen, setLogoutOpen] = useState(false);
	// Contact us lapses when the page changes (like the menu itself).
	const [contactPath, setContactPath] = useState<string | null>(null);
	const contactOpen = contactPath === pathname;
	const guest = signedIn === false;
	// The menu's pages load as soon as it opens, so picking one is instant.
	usePrefetch([...experiences.map((e) => e.href), "/how-to", "/faqs", guest ? "/login" : PROFILE], open);

	// Close whenever the route changes (header logo/points links included).
	const onCloseRef = useRef(onClose);
	useEffect(() => {
		onCloseRef.current = onClose;
	});
	useEffect(() => {
		onCloseRef.current();
	}, [pathname]);

	useEffect(() => {
		if (!open || logoutOpen || contactOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onCloseRef.current();
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open, logoutOpen, contactOpen]);

	// The logout action redirects home itself, with a fresh signed-out render.
	const confirmLogout = async () => {
		await logout();
	};

	return (
		<>
			<div
				inert={!open}
				className={cn(
					"fixed inset-0 z-40 mx-auto w-full overflow-hidden transition-[visibility] duration-300 md:max-w-[39rem] lg:max-w-none",
					open ? "visible" : "invisible",
				)}
			>
				<button
					type="button"
					aria-label="Close menu"
					tabIndex={-1}
					onClick={onClose}
					className={cn("absolute inset-0 bg-sprite-ink/55 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
				/>

				<nav
					aria-label="Menu"
					className={cn(
						"absolute inset-y-0 left-0 flex w-[33.6rem] max-w-[86%] flex-col lg:w-[40.3rem] overflow-hidden rounded-r-[2.8rem] bg-frost-sky shadow-[0.8rem_0_3.2rem_rgba(0,51,20,0.3)] transition-transform duration-300 ease-out",
						open ? "translate-x-0" : "-translate-x-full",
					)}
				>
					<Image src={frostBg} alt="" sizes="34rem" className="pointer-events-none absolute inset-0 size-full object-cover object-top" />
					<Image src={frostSoft} alt="" sizes="15rem" className="pointer-events-none absolute -top-[1rem] right-[-5.2rem] h-[14.9rem] w-[14.6rem] opacity-25" />
					<Image src={iceCube} alt="" sizes="11rem" className="pointer-events-none absolute right-[-8.4rem] bottom-[9.4rem] size-[10.8rem]" />
					<Image src={iceCube} alt="" sizes="8.3rem" className="pointer-events-none absolute bottom-[-3.9rem] left-[-4.3rem] size-[8.3rem] rotate-12" />

					<div className="relative flex flex-1 flex-col gap-[1.6rem] overflow-y-auto overscroll-contain px-[2rem] pt-[0.85rem] pb-[1.6rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
						<div className="flex h-[4rem] shrink-0 items-center justify-between">
							<Link href="/" onClick={onClose} aria-label="Sprite® home">
								<Image src={logoWhite} alt="Sprite®" sizes="7.6rem" className="h-[3.2rem] w-[7.6rem] object-contain" />
							</Link>
							<div className="flex items-center gap-[0.8rem]">
								<LanguagePicker size="menu" />
								<button
									type="button"
									aria-label="Close menu"
									onClick={onClose}
									className="flex size-[4rem] items-center justify-center rounded-full bg-white text-sprite-ink"
								>
									<Icon name="close" className="size-[2rem]" />
								</button>
							</div>
						</div>

						{guest ? (
							<PlateCard
								yellow={{ x: "0.35rem", y: "0.35rem", rotate: "3deg" }}
								green={{ x: "-0.25rem", y: "0.45rem", rotate: "-2.5deg" }}
								className={cn("flex shrink-0 flex-col gap-[1.2rem] p-[1.6rem]", cardShadow)}
							>
								<Text Tag="span" className="flex h-[2.4rem] items-center">
									<Image
										src={loginTitle}
										alt="Log in to explore Sprite® cult"
										style={{ height: `${loginTitle.height / 30}rem` }}
										className="w-auto max-w-full"
									/>
								</Text>
								<Link href="/login" onClick={onClose} className="flex h-[5.2rem] items-center justify-center rounded-full bg-sprite-green">
									<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-black text-white uppercase">
										Log in
									</Text>
								</Link>
							</PlateCard>
						) : (
							<PlateCard
								yellow={{ x: "0.6rem", y: "0.35rem", rotate: "0.2deg" }}
								green={{ x: "-0.45rem", y: "0.65rem", rotate: "-2.5deg" }}
								className={cardShadow}
							>
								<Link
									href={PROFILE}
									onClick={onClose}
									aria-label={`${handle || "My profile"}: edit profile`}
									className="flex h-[8rem] items-center gap-[1.2rem] p-[1.6rem]"
								>
									<span className="flex size-[4.8rem] shrink-0 items-center justify-center rounded-full bg-sprite-green text-white">
										<Icon name="user" className="size-[2.4rem]" />
									</span>
									<span className="flex min-w-0 flex-1 flex-col gap-[0.4rem]">
										<Text Tag="span" className="truncate font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-sprite-ink">
											{handle || "My profile"}
										</Text>
										<span className="flex items-center gap-[0.8rem]">
											{mobile && (
												<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/80">
													{mobile}
												</Text>
											)}
											{points !== undefined && (
												<span className="flex h-[2rem] items-center gap-[0.4rem] rounded-full bg-sprite-yellow px-[0.8rem] text-sprite-ink">
													<CrownCoin className="size-[1.2rem]" />
													<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold">
														{points}
													</Text>
												</span>
											)}
										</span>
									</span>
									<span className="flex size-[3.6rem] shrink-0 items-center justify-center rounded-full bg-sprite-green/12 text-sprite-ink">
										<Icon name="edit" className="size-[1.8rem]" />
									</span>
								</Link>
							</PlateCard>
						)}

						{/* Invite friends: the plus-one flow in Profile. */}
						<Link
							href={signedIn ? `${PROFILE}?open=invite` : "/login?next=%2Fmy-wins%2Fprofile%3Fopen%3Dinvite"}
							onClick={onClose}
							className="flex min-h-[8.2rem] shrink-0 items-center gap-[1.2rem] rounded-[2rem] bg-sprite-yellow px-[1.6rem] py-[1.2rem]"
						>
							<span className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-white text-sprite-ink">
								<Icon name="share" className="size-[2rem]" />
							</span>
							<span className="flex min-w-0 flex-1 flex-col gap-[0.2rem]">
								<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-sprite-ink">
									Invite friends
								</Text>
								<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/80">
									Get 10 points when a friend signs up with your code
								</Text>
							</span>
							<Icon name="chevron-right" className="size-[2rem] text-sprite-ink" />
						</Link>

						<div className={cn("flex shrink-0 flex-col rounded-[2rem] bg-white px-[1.6rem] py-[0.4rem]", cardShadow)}>
							<button
								type="button"
								aria-expanded={experiencesOpen}
								aria-controls={experiencesId}
								onClick={() => setExperiencesOpen((current) => !current)}
								className="flex h-[4.8rem] w-full items-center gap-[1.2rem] text-left"
							>
								<IconDisc icon="explore" />
								<Text Tag="span" className={cn(rowText, "min-w-0 flex-1")}>
									Experiences
								</Text>
								<Icon name={experiencesOpen ? "chevron-up" : "chevron-down"} className="size-[2rem] text-sprite-ink" />
							</button>
							{/* Height animates with the grid-rows 0fr → 1fr trick. */}
							<div
								id={experiencesId}
								inert={!experiencesOpen}
								className={cn(
									"grid transition-[grid-template-rows] duration-300 ease-out",
									experiencesOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
								)}
							>
								<ul className="min-h-0 overflow-hidden">
									{experiences.map((item, i) => (
										<li key={item.title} className={cn("pl-[4.4rem]", i === experiences.length - 1 && "pb-[0.4rem]")}>
											<Link href={item.href} onClick={onClose} className="flex h-[4.8rem] items-center gap-[1.2rem]">
												<IconDisc icon={item.icon} />
												<span className="flex min-w-0 flex-1 flex-col">
													<Text Tag="span" className="font-aktiv text-[1.4rem] leading-[2rem] font-bold text-sprite-ink">
														{item.title}
													</Text>
													<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-sprite-ink/70">
														{item.subtitle}
													</Text>
												</span>
												<Icon name="chevron-right" className="size-[1.6rem] text-sprite-ink" />
											</Link>
										</li>
									))}
								</ul>
							</div>
							<Row icon="info" label="How it works" href="/how-to" onClick={onClose} />
							<Row icon="help" label="FAQs" href="/faqs" onClick={onClose} />
							{/* Today's invite code flow: Profile's invite code form, or the sign up form for guests. */}
							<Row icon="ticket" label="Have an invite code?" href={guest ? "/login" : PROFILE} onClick={onClose} />
							<Row icon="shopping-bag" label="Shop now" onClick={onShopNow} />
							<Row icon="headset" label="Contact us" onClick={() => setContactPath(pathname)} />
							{signedIn && <Row icon="log-out" label="Log out" chevron={false} onClick={() => setLogoutOpen(true)} />}
						</div>

						<footer className="mt-auto flex shrink-0 flex-col gap-[1.2rem] border-t border-sprite-rule/35 pt-[1.2rem]">
							<ul className="flex justify-center gap-[1.2rem]">
								{socials.map((social) => (
									<li key={social.label}>
										<a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className="flex size-[2rem] text-sprite-ink">
											<Icon name={social.icon} className="size-[2rem]" />
										</a>
									</li>
								))}
							</ul>
							<div className="flex flex-col items-center gap-[0.8rem]">
								<Text className="font-aktiv text-[0.8rem] leading-[1.02rem] text-sprite-ink">© 2026 Sprite®. All Rights Reserved.</Text>
								<Text className="font-aktiv text-[0.8rem] leading-[1.02rem] font-bold text-sprite-ink">
									<Link href="/terms" onClick={onClose} className="underline">
										T&amp;C
									</Link>
									{" | "}
									<Link href="/privacy" onClick={onClose} className="underline">
										Privacy Policy
									</Link>
								</Text>
								<span className="flex items-center gap-[0.4rem]">
									<VegMark className="size-[1rem]" />
									<Text Tag="span" className="font-aktiv text-[0.8rem] leading-[1.4rem] text-sprite-ink">
										CARBONATED WATER. TRADEMARK OWNER: THE COCA-COLA COMPANY.
									</Text>
								</span>
							</div>
						</footer>
					</div>
				</nav>
			</div>

			<MenuLogoutDialog open={logoutOpen} onClose={() => setLogoutOpen(false)} onConfirm={confirmLogout} />
			<MenuContactDialog open={contactOpen} onClose={() => setContactPath(null)} />
		</>
	);
};

export default MainMenu;
