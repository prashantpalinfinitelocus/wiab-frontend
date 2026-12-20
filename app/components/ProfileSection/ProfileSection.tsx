"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import ProfileAccordion from "@/app/components/ProfileAccordion/ProfileAccordion";
import ProfileDetailsForm, { type DetailsField } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import ProfilePreferences, { type PreferenceQuestion } from "@/app/components/ProfilePreferences/ProfilePreferences";
import ReferralSection from "@/app/components/ReferralSection/ReferralSection";
import type { Referrals } from "@/app/lib/api-types";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const avatar = asset("/profile2/avatar.svg");
const headingProfile = asset("/profile2/h-my-profile.svg");
const smile = asset("/profile2/ic-smile.svg");
const userIcon = asset("/profile2/ic-user.svg");

export type ProfilePanel = "details" | "invite" | "vibe";

type ProfileSectionProps = {
	className?: string;
	/** href makes the card a link (the Log in card when signed out). */
	user: { handle: string; summary: string; href?: string };
	fields: DetailsField[];
	/** No name saved yet: the details subtitle asks for them (Figma 3830:18919). */
	detailsEmpty?: boolean;
	questions: PreferenceQuestion[];
	/** Saved vibe answers ("yes" / "no" by question ID). */
	preferences?: Record<string, string>;
	/** Signed in: the Invite a friend accordion. */
	referrals?: Referrals | null;
	/** Which accordion starts open (all closed by default, like Figma 3805:27888). */
	initialOpen?: ProfilePanel | null;
};

/** My profile (Figma 3805:27888 and its open states): the player card, then Personal details, Invite a friend and
 * Your vibe, one open at a time. */
const ProfileSection = ({ className, user, fields, detailsEmpty, questions, preferences, referrals, initialOpen = null }: ProfileSectionProps) => {
	const [open, setOpen] = useState<ProfilePanel | null>(initialOpen);
	const toggle = (panel: ProfilePanel) => setOpen((current) => (current === panel ? null : panel));
	const [detailsInvalid, setDetailsInvalid] = useState(false);
	const [vibeDone, setVibeDone] = useState(() => questions.every((q) => preferences?.[q.id] === "yes" || preferences?.[q.id] === "no"));

	return (
		<section className={cn("flex flex-col gap-[2.4rem]", className)}>
			<Heading Tag="h1" className="flex h-[4rem] items-center">
				<Image src={headingProfile} alt="My profile" priority className="h-[3.8rem] w-auto" />
			</Heading>

			<div className="flex flex-col gap-[1.6rem]">
				<PlayerCard
					href={user.href}
					className="flex h-[8rem] w-full items-center gap-[1.2rem] rounded-[2rem] bg-white p-[1.6rem] shadow-[0_0.8rem_2rem_rgba(10,79,181,0.2)]"
				>
					<span className="flex size-[4.8rem] shrink-0 items-center justify-center rounded-full bg-linear-to-b from-green-tab to-green-dark shadow-[inset_0_0.1rem_0.1rem_rgba(255,255,255,0.35)]">
						<Image src={avatar} alt="" className="h-[2.8rem] w-[2.1rem]" />
					</span>
					<span className="flex min-w-0 flex-1 flex-col gap-[0.4rem] text-profile-ink">
						<Text Tag="span" className="truncate font-aktiv text-[1.6rem] leading-[2rem] font-bold tracking-[-0.02em]">
							{user.handle}
						</Text>
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium tracking-[-0.02em] text-profile-ink/80">
							{user.summary}
						</Text>
					</span>
				</PlayerCard>

				<ProfileAccordion
					icon={userIcon}
					title="Personal details"
					subtitle={detailsInvalid ? "Fix the highlighted fields to save" : detailsEmpty ? "Add your name, email and address" : "Name, phone, email and address"}
					open={open === "details"}
					onToggle={() => toggle("details")}
				>
					<ProfileDetailsForm fields={fields} onInvalidChange={setDetailsInvalid} />
				</ProfileAccordion>

				{referrals && <ReferralSection referrals={referrals} open={open === "invite"} onToggle={() => toggle("invite")} />}

				<ProfileAccordion
					icon={smile}
					title="Your vibe"
					subtitle={vibeDone ? `All ${questions.length} answered, drops matched to you` : `${questions.length} quick questions, yes or no`}
					open={open === "vibe"}
					onToggle={() => toggle("vibe")}
				>
					<ProfilePreferences questions={questions} initialAnswers={preferences} onCompleteChange={setVibeDone} />
				</ProfileAccordion>
			</div>
		</section>
	);
};

/** The player card: a link to the login screen when it has an href, otherwise plain. */
const PlayerCard = ({ href, className, children }: { href?: string; className: string; children: ReactNode }) =>
	href ? (
		<Link href={href} className={cn(className, "transition-transform active:scale-[0.98]")}>
			{children}
		</Link>
	) : (
		<div className={className}>{children}</div>
	);

export default ProfileSection;
