"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import AuthCard from "@/app/components/AuthCard/AuthCard";
import { AuthBackdrop } from "@/app/components/AuthOverlay/AuthOverlay";
import type { Award } from "@/app/lib/api-types";
import { rewardArt } from "@/app/lib/rewards";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const heading = asset("/claim/h-reward-forfeited.png");

/** Forfeited prizes already shown, by award id. */
const SEEN_KEY = "wiab.forfeit-seen";

const readSeen = (): string[] => {
	try {
		const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
		return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
};

/** Reward forfeited (Figma LB15, LB16): once per prize, after its 72-hour claim window closed unclaimed. */
const RewardForfeitedNotice = ({ awards }: { awards: Award[] }) => {
	const [award, setAward] = useState<Award>();

	useEffect(() => {
		const seen = readSeen();
		// Shown after hydration: which prizes were already seen lives in this browser only.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setAward(awards.find((a) => a.status === "forfeited" && !seen.includes(a.id)));
	}, [awards]);

	if (!award) return null;
	const close = () => {
		localStorage.setItem(SEEN_KEY, JSON.stringify([...readSeen(), award.id].slice(-50)));
		setAward(undefined);
	};
	const art = rewardArt(award.kind);

	return (
		<div className="fixed inset-0 z-50 mx-auto flex w-full items-center justify-center px-[2.4rem] md:max-w-[39rem] lg:max-w-none">
			<AuthBackdrop wash="opacity-75" />
			<div role="alertdialog" aria-modal="true" aria-label="Reward forfeited" className="relative w-[34.2rem] max-w-full lg:w-[43rem]">
				<AuthCard close={{ onClick: close }} className="flex flex-col items-center gap-[1.6rem] rounded-[1.6rem] px-[2.4rem] pb-[2.4rem] text-center">
					<span className="flex size-[4.8rem] items-center justify-center rounded-full bg-sprite-yellow">
						<Icon name="timer" className="size-[2.4rem] text-sprite-ink" />
					</span>
					<Heading Tag="h1" className="flex items-center justify-center">
						<Image src={heading} alt="Reward forfeited" style={{ width: `${heading.width / 30}rem` }} className="h-auto max-w-full" />
					</Heading>
					<Text className="font-aktiv text-[1.3rem] leading-[1.8rem] font-medium text-auth-ink">
						You didn’t claim your {award.title} within 72 hours, so it has gone to the next player as per the T&amp;Cs. More drops are
						still up for grabs.
					</Text>
					<div className="relative flex w-full items-center gap-[1.2rem] overflow-hidden rounded-[1.2rem] bg-sprite-green/8 p-[1.2rem] text-left">
						<Image src={art} alt="" style={{ width: `${art.width / 30}rem` }} className="h-auto shrink-0" />
						<span className="flex min-w-0 flex-col">
							<Text Tag="span" className="font-aktiv text-[1.3rem] leading-[1.8rem] font-bold text-sprite-ink">
								{award.title}
							</Text>
							<Text Tag="span" className="font-aktiv text-[1.1rem] leading-[1.4rem] font-medium text-sprite-ink/70">
								Unclaimed after 72 hrs
							</Text>
						</span>
						<Text
							Tag="span"
							className="absolute right-[0.8rem] bottom-[0.8rem] -rotate-12 rounded-[0.4rem] border-2 border-live-red px-[0.6rem] font-aktiv text-[1rem] leading-[1.6rem] font-black text-live-red uppercase"
						>
							Forfeited
						</Text>
					</div>
					<Link href="/terms" className="font-aktiv text-[1.1rem] font-bold text-sprite-ink underline">
						*T&amp;C apply
					</Link>
					<Link
						href="/fresh-tap"
						onClick={close}
						className="flex h-[4.8rem] w-full items-center justify-center rounded-[2.8rem] bg-auth-green font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase"
					>
						Keep playing
					</Link>
				</AuthCard>
			</div>
		</div>
	);
};

export default RewardForfeitedNotice;
