"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { Award } from "@/app/lib/api-types";
import { rewardArt } from "@/app/lib/rewards";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const headingClaimedLolla = asset("/claim/h-claimed-lolla.png");
const headingCongrats = asset("/claim/h-congrats-again.png");
const headingShare = asset("/claim/h-share-win.png");

type ClaimTicketProps = {
	award: Award;
	/** The site's public URL, for share links. */
	siteUrl: string;
	/** Chill Points a friend's sign-up earns, for the invite row. */
	invitePoints: number;
	className?: string;
};

const pill = "flex h-[4.8rem] w-full items-center justify-center rounded-full font-aktiv text-[1.4rem] leading-[2rem] font-black uppercase";

/** Draws the e-ticket (title, holder, QR, code) to a PNG and downloads it. */
async function downloadTicket(award: Award) {
	const qr = new window.Image();
	qr.src = award.ticket_qr!;
	await qr.decode();
	const canvas = document.createElement("canvas");
	canvas.width = 720;
	canvas.height = 1000;
	const g = canvas.getContext("2d")!;
	g.fillStyle = "#01a951";
	g.fillRect(0, 0, 720, 1000);
	g.fillStyle = "#ffffff";
	g.textAlign = "center";
	g.font = "italic 900 44px Arial";
	g.fillText(award.title, 360, 110, 640);
	g.font = "700 28px Arial";
	if (award.holder) g.fillText(`Holder: ${award.holder}`, 360, 170, 640);
	if (award.city) g.fillText(`City: ${award.city}`, 360, 215, 640);
	g.fillRect(160, 260, 400, 400);
	g.drawImage(qr, 180, 280, 360, 360);
	g.font = "900 40px Arial";
	g.fillText(award.ticket ?? "", 360, 730);
	g.font = "500 24px Arial";
	g.fillText("Show this QR at entry. Sprite® x Lollapalooza India", 360, 790, 640);
	const link = document.createElement("a");
	link.href = canvas.toDataURL("image/png");
	link.download = `${award.ticket ?? "ticket"}.png`;
	link.click();
}

/** Share your win (Figma C7): a sheet of share targets over the ticket. */
const ShareSheet = ({ text, url, onClose }: { text: string; url: string; onClose: () => void }) => {
	const message = `${text} ${url}`;
	const targets = [
		{ label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(message)}`, tone: "bg-[#25d366]", icon: "whatsapp" },
		{ label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, tone: "bg-[#1877f2]", icon: "facebook" },
		{ label: "Instagram", href: "https://www.instagram.com/", tone: "bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)]", icon: "instagram" },
	] as const;
	const more = async () => {
		try {
			await navigator.share?.({ text, url });
		} catch {
			/* dismissed */
		}
	};
	return (
		<div className="fixed inset-0 z-50 mx-auto flex w-full items-end md:max-w-[39rem] lg:max-w-none lg:items-center lg:justify-center">
			<button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-sprite-ink/50 backdrop-blur-[0.4rem]" />
			<div role="dialog" aria-modal="true" aria-label="Share your win" className="relative w-full rounded-t-[2.4rem] bg-white px-[2.4rem] pt-[2.4rem] pb-[3.2rem] lg:w-[56rem] lg:rounded-[2.4rem]">
				<div className="flex items-center justify-between">
					<Heading Tag="h2">
						<Image src={headingShare} alt="Share your win" style={{ width: `${headingShare.width / 30}rem` }} className="h-auto" />
					</Heading>
					<button type="button" aria-label="Close" onClick={onClose} className="flex size-[3.2rem] items-center justify-center rounded-full border border-sprite-ink/20">
						<Icon name="close" className="size-[1.6rem] text-sprite-ink" />
					</button>
				</div>
				<div className="mt-[2rem] grid grid-cols-4 gap-[1.2rem]">
					{targets.map((t) => (
						<a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-[0.6rem]">
							<span className={cn("flex size-[4.8rem] items-center justify-center rounded-full text-white", t.tone)}>
								{t.icon === "whatsapp" ? <Icon name="phone" className="size-[2.2rem]" /> : <Icon name={t.icon} className="size-[2.2rem]" />}
							</span>
							<Text Tag="span" className="font-aktiv text-[1rem] font-bold text-sprite-ink uppercase">
								{t.label}
							</Text>
						</a>
					))}
					<button type="button" onClick={more} className="flex flex-col items-center gap-[0.6rem]">
						<span className="flex size-[4.8rem] items-center justify-center rounded-full bg-sprite-yellow text-sprite-ink">
							<Icon name="share" className="size-[2.2rem]" />
						</span>
						<Text Tag="span" className="font-aktiv text-[1rem] font-bold text-sprite-ink uppercase">
							More
						</Text>
					</button>
				</div>
			</div>
		</div>
	);
};

/** After the claim (Figma C5 Lolla pass, C6 meet & greet, C8 already claimed): the e-ticket with its QR, download,
 * share and invite; a posted prize shows its delivery promise instead of a QR. */
const ClaimTicket = ({ award, siteUrl, invitePoints, className }: ClaimTicketProps) => {
	const [sharing, setSharing] = useState(false);
	const art = rewardArt(award.kind);
	const qr = award.eticket && award.ticket_qr;
	const shareText = `I just won a ${award.title} with Sprite®! Play Fresh Tap and win yours.`;

	return (
		<>
			<div className={cn("relative isolate", className)}>
				<span aria-hidden className="absolute inset-0 -z-10 -translate-x-[0.4rem] translate-y-[0.8rem] -rotate-2 rounded-[2.4rem] bg-sprite-green" />
				<span aria-hidden className="absolute inset-0 -z-10 translate-x-[0.4rem] translate-y-[0.6rem] rotate-2 rounded-[2.4rem] bg-sprite-yellow" />
				<div className="flex flex-col items-center gap-[1.6rem] rounded-[2.4rem] bg-white px-[2rem] pt-[2.8rem] pb-[2.4rem] text-center">
					<Heading Tag="h1">
						{qr || award.kind !== "lolla_pass" ? (
							<Image src={headingCongrats} alt="Congratulations again!!" style={{ width: `${headingCongrats.width / 30}rem` }} className="h-auto max-w-full" />
						) : (
							<Image src={headingClaimedLolla} alt="You have claimed for Lollapalooza India tickets" style={{ width: `${headingClaimedLolla.width / 30}rem` }} className="h-auto max-w-full" />
						)}
					</Heading>

					{qr ? (
						<div className="flex w-full items-stretch gap-[1.2rem] rounded-[1.6rem] bg-linear-to-br from-score-top to-score-bottom p-[1.4rem] text-left text-white">
							<div className="flex min-w-0 flex-1 flex-col gap-[0.8rem]">
								<div className="flex items-center gap-[0.8rem]">
									<Image src={art} alt="" style={{ width: `${(art.width / 30) * 0.8}rem` }} className="h-auto shrink-0 rounded-[0.4rem]" />
									<Text Tag="span" className="font-aktiv text-[1.4rem] leading-[1.7rem] font-black italic">
										{award.title}
									</Text>
								</div>
								{award.city && (
									<span className="flex flex-col">
										<Text Tag="span" className="font-aktiv text-[0.9rem] font-bold tracking-[0.08em] uppercase opacity-80">
											City
										</Text>
										<Text Tag="span" className="font-aktiv text-[1.4rem] font-bold">
											{award.city}
										</Text>
									</span>
								)}
								{award.holder && (
									<span className="flex flex-col">
										<Text Tag="span" className="font-aktiv text-[0.9rem] font-bold tracking-[0.08em] uppercase opacity-80">
											Holder
										</Text>
										<Text Tag="span" className="truncate font-aktiv text-[1.4rem] font-bold">
											{award.holder}
										</Text>
									</span>
								)}
							</div>
							<div className="flex shrink-0 flex-col items-center gap-[0.4rem] border-l border-dashed border-white/60 pl-[1.2rem]">
								{/* eslint-disable-next-line @next/next/no-img-element -- a data URL from the API, not a static asset */}
								<img src={award.ticket_qr} alt={`Ticket QR ${award.ticket}`} className="size-[8.8rem] rounded-[0.6rem] bg-white p-[0.4rem]" />
								<Text Tag="span" className="font-aktiv text-[1rem] font-black tracking-[0.04em]">
									{award.ticket}
								</Text>
							</div>
						</div>
					) : (
						<Image src={art} alt="" style={{ width: `${(art.width / 30) * 1.6}rem` }} className="h-auto" />
					)}

					<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-sprite-ink">{award.delivery}</Text>
					{!qr && (
						<Text Tag="span" className="flex items-center gap-[0.6rem] rounded-full bg-sprite-yellow px-[1.4rem] py-[0.6rem] font-aktiv text-[1.2rem] font-bold text-sprite-ink">
							<Icon name="calendar" className="size-[1.6rem]" />
							Estimated delivery: 7 to 10 business days
						</Text>
					)}

					<div className="flex w-full flex-col gap-[1.2rem]">
						{qr && (
							<button type="button" onClick={() => void downloadTicket(award)} className={cn(pill, "bg-sprite-green text-white")}>
								Download now
							</button>
						)}
						<button type="button" onClick={() => setSharing(true)} className={cn(pill, qr ? "border-2 border-sprite-green text-sprite-green" : "bg-sprite-green text-white")}>
							Share your winning
						</button>
						<Link
							href="/my-wins/profile?open=invite"
							className="flex h-[5.2rem] items-center gap-[1rem] rounded-[1.4rem] border border-sprite-ink/15 px-[1.2rem]"
						>
							<span className="flex size-[3.2rem] items-center justify-center rounded-[0.8rem] bg-sprite-yellow">
								<Icon name="user" className="size-[1.8rem] text-sprite-ink" />
							</span>
							<Text Tag="span" className="flex-1 text-left font-aktiv text-[1.3rem] font-black text-sprite-ink uppercase">
								Invite friends
							</Text>
							<Text Tag="span" className="rounded-full bg-sprite-lime/40 px-[1rem] py-[0.4rem] font-aktiv text-[1.1rem] font-bold text-sprite-ink">
								Get {invitePoints} points
							</Text>
						</Link>
						<Link href="/terms" className="font-aktiv text-[1.1rem] font-bold text-sprite-ink underline">
							*T&amp;C apply
						</Link>
					</div>
				</div>
			</div>
			{sharing && <ShareSheet text={shareText} url={siteUrl} onClose={() => setSharing(false)} />}
		</>
	);
};

export default ClaimTicket;
