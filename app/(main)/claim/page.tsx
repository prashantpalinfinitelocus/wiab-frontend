import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import ClaimForm from "@/app/components/ClaimForm/ClaimForm";
import ClaimTicket from "@/app/components/ClaimTicket/ClaimTicket";
import FrostPage from "@/app/components/FrostPage/FrostPage";
import { rewardArt } from "@/app/lib/rewards";
import { getAwards, getMe, getReferrals } from "@/app/lib/server/queries";
import Heading from "@/app/ui/Heading";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const heading = asset("/claim/h-claim-reward.png");
const headingForfeited = asset("/claim/h-reward-forfeited.png");

export const metadata: Metadata = { title: "Claim your reward | Sprite" };

/** Chill Points for a friend's sign-up when the referral read is unavailable. */
const DEFAULT_INVITE_POINTS = 10;

/**
 * Claim your reward (Figma 05 Claim). An open prize shows the form (C1-C4); a claimed one its e-ticket (C5, C6, C8);
 * one whose 72-hour window closed says it was forfeited. The prize comes as `?award=<id>`. Only the winner can open it; anyone else gets a 404.
 */
export default function ClaimPage({ searchParams }: PageProps<"/claim">) {
	return (
		<Suspense>
			<Claim searchParams={searchParams} />
		</Suspense>
	);
}

async function Claim({ searchParams }: Pick<PageProps<"/claim">, "searchParams">) {
	const { award: param } = await searchParams;
	const id = typeof param === "string" ? param : "";
	const me = await getMe();
	if (!me) redirect(`/login?next=${encodeURIComponent(`/claim?award=${id}`)}`);
	const [awards, referrals, h] = await Promise.all([getAwards(), getReferrals(), headers()]);
	const award = awards?.awards.find((a) => a.id === id);
	if (!award) notFound();
	const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
	const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

	return (
		<FrostPage className="gap-[1.6rem]">
			<div className="flex flex-col gap-[0.8rem]">
				<div className="flex items-center gap-[1.2rem]">
					<Link href="/my-wins" aria-label="Close" className="flex size-[4rem] shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]">
						<Icon name="close" className="size-[2rem] text-sprite-ink" />
					</Link>
					<Heading Tag="h1">
						<Image src={heading} alt="Claim your reward" priority style={{ width: `${heading.width / 30}rem` }} className="h-auto max-w-full" />
					</Heading>
				</div>
				{award.status === "open" && (
					<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-sprite-ink">Help us with your personal details so we can deliver your reward.</Text>
				)}
			</div>

			{award.status === "open" && <ClaimForm award={award} mobile={me.mobile} name={me.name ?? ""} email={me.email ?? ""} />}
			{award.status === "claimed" && (
				<ClaimTicket award={award} siteUrl={`${proto}://${host}`} invitePoints={referrals?.reward_points ?? DEFAULT_INVITE_POINTS} />
			)}
			{award.status === "forfeited" && (
				<div className="flex flex-col items-center gap-[1.6rem] rounded-[2.4rem] bg-white p-[2.4rem] text-center">
					<span className="flex size-[4.8rem] items-center justify-center rounded-full bg-sprite-yellow">
						<Icon name="timer" className="size-[2.4rem] text-sprite-ink" />
					</span>
					<Heading Tag="h2">
						<Image src={headingForfeited} alt="Reward forfeited" style={{ width: `${headingForfeited.width / 30}rem` }} className="h-auto max-w-full" />
					</Heading>
					<Image src={rewardArt(award.kind)} alt="" className="h-auto w-[8rem]" />
					<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-sprite-ink">
						The 72-hour window to claim your {award.title} has closed, so it has gone to the next player as per the T&amp;Cs. More drops are still up for grabs.
					</Text>
					<Link href="/fresh-tap" className="flex h-[4.8rem] w-full items-center justify-center rounded-full bg-sprite-green font-aktiv text-[1.4rem] font-black text-white uppercase">
						Keep playing
					</Link>
				</div>
			)}
		</FrostPage>
	);
}
