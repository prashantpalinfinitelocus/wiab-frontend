"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";

import InviteSheet from "@/app/components/InviteSheet/InviteSheet";
import InviteTickets, { type TicketState } from "@/app/components/InviteTickets/InviteTickets";
import { FieldError } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import type { Referral, ReferralSent } from "@/app/lib/api-types";
import { inviteErrorFor, mobileError, sendReferral, spacedMobile } from "@/app/lib/referral";
import { copyText } from "@/app/lib/clipboard";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const headingInvite = asset("/profile2/h-invite-friends.svg");
const headingSent = asset("/profile2/h-invite-sent.svg");
const headingToday = asset("/profile2/h-todays-invites.svg");

type ReferDialogProps = {
	className?: string;
	open: boolean;
	onClose: () => void;
	rewardPoints: number;
	dailyLimit: number;
	leftToday: number;
	/** Today's tickets (joined, sent, open). */
	tickets: TicketState[];
	/** The player's referrals, to tell "already invited by you" from someone else's invite. */
	referrals: Referral[];
	/** A referral went through (the section adds the row and the new daily count). */
	onSent: (sent: ReferralSent) => void;
	/** The API says today's limit is used up. */
	onLimit: () => void;
};

export const limitMessage = (limit: number) => `You have used all ${limit} invites for today. Come back tomorrow!`;

export const greenButton =
	"flex h-[5.2rem] w-full items-center justify-center rounded-full bg-profile-green font-aktiv text-[1.6rem] leading-[2rem] font-black text-white uppercase";

/** Invite friends (Figma 3773:23343 to 3773:25163): today's tickets, the friend's mobile (fixed +91) and INVITE NOW,
 * then Invite sent! with the player's code. Errors map the referral API's codes to the designed states. */
const ReferDialog = ({ className, open, onClose, ...props }: ReferDialogProps) => {
	const titleId = useId();
	// A fresh form every time the sheet opens.
	const [round, setRound] = useState(0);
	const close = () => {
		onClose();
		setRound((r) => r + 1);
	};

	return (
		<InviteSheet className={className} open={open} onClose={close} heading={{ src: headingInvite, alt: "Invite friends", id: titleId }}>
			<ReferDialogBody key={round} onAnother={() => setRound((r) => r + 1)} {...props} />
		</InviteSheet>
	);
};

const ReferDialogBody = ({
	rewardPoints,
	dailyLimit,
	leftToday,
	tickets,
	referrals,
	onSent,
	onLimit,
	onAnother,
}: Omit<ReferDialogProps, "open" | "className" | "onClose"> & { onAnother: () => void }) => {
	const inputId = useId();
	const errorId = useId();
	const [mobile, setMobile] = useState("");
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);
	const [sent, setSent] = useState<{ data: ReferralSent; mobile: string } | null>(null);
	const limited = leftToday <= 0;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (pending || limited) return;
		const invalid = mobileError(mobile);
		setError(invalid);
		if (invalid) return;
		setPending(true);
		const res = await sendReferral(mobile);
		setPending(false);
		if (res.ok) {
			setSent({ data: res.data, mobile });
			onSent(res.data);
			return;
		}
		if (res.code === "REFER_DAILY_LIMIT") {
			onLimit();
			return;
		}
		setError(inviteErrorFor(res, mobile, referrals));
	};

	return (
		<>
			<div className="flex items-center justify-between gap-[1.2rem]">
				<Heading Tag="h3" className="flex h-[2.6rem] items-center">
					<Image src={headingToday} alt="Today’s invites" className="h-[1.9rem] w-auto" />
				</Heading>
				<Text Tag="span" className="rounded-full bg-profile-yellow px-[1rem] py-[0.4rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-ink">
					{leftToday} left today
				</Text>
			</div>
			<InviteTickets tickets={tickets} rewardPoints={rewardPoints} />

			{sent ? (
				<InviteSent sent={sent.data} mobile={sent.mobile} rewardPoints={rewardPoints} canInvite={!limited} onAnother={onAnother} />
			) : (
				<form onSubmit={submit} noValidate className="flex flex-col gap-[1.2rem]">
					<div className="flex flex-col gap-[0.8rem]">
						<label htmlFor={inputId} className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-ink">
							Friend’s mobile number
						</label>
						<div
							className={cn(
								"flex h-[5.2rem] w-full items-center gap-[0.8rem] rounded-[1.2rem] border border-profile-ink/20 bg-white px-[1.6rem] focus-within:border-profile-green",
								error && "border-profile-red focus-within:border-profile-red",
							)}
						>
							<Text Tag="span" aria-hidden className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-profile-ink">
								+91
							</Text>
							<span aria-hidden className="h-[2.4rem] w-px bg-profile-ink/20" />
							<input
								id={inputId}
								type="tel"
								inputMode="numeric"
								autoComplete="off"
								maxLength={11}
								placeholder="Enter your friend’s number"
								value={spacedMobile(mobile)}
								onChange={(e) => {
									setMobile(e.target.value.replace(/\D/g, "").slice(0, 10));
									setError("");
								}}
								aria-invalid={error ? true : undefined}
								aria-describedby={errorId}
								className="min-w-0 flex-1 bg-transparent font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-profile-ink outline-none placeholder:text-profile-ink/50"
							/>
						</div>
						<div id={errorId} aria-live="polite">
							{limited ? (
								<FieldError tone="info" message={limitMessage(dailyLimit)} />
							) : error ? (
								<FieldError message={error} />
							) : (
								<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink/75">
									Your friend gets an SMS with your invite code.
								</Text>
							)}
						</div>
					</div>
					<button type="submit" disabled={pending || limited || mobile.length === 0} className={cn(greenButton, "disabled:opacity-40")}>
						{pending ? "Sending…" : "Invite now"}
					</button>
				</form>
			)}
		</>
	);
};

/** Invite sent (Figma 3773:23943): the player's code with COPY CODE, the number it went to, INVITE ANOTHER. */
const InviteSent = ({
	sent,
	mobile,
	rewardPoints,
	canInvite,
	onAnother,
}: {
	sent: ReferralSent;
	mobile: string;
	rewardPoints: number;
	canInvite: boolean;
	onAnother: () => void;
}) => {
	const [copied, setCopied] = useState<"" | "yes" | "no">("");
	const copy = async () => setCopied((await copyText(sent.code)) ? "yes" : "no");

	return (
		<div className="flex flex-col gap-[1.2rem] pt-[0.8rem]">
			<div className="flex flex-col items-center gap-[0.2rem]">
				<Heading Tag="h3" className="flex h-[3.6rem] items-center">
					<Image src={headingSent} alt="Invite sent!" className="h-[1.8rem] w-auto" />
				</Heading>
				<Text className="text-center font-aktiv text-[1.2rem] leading-[2rem] font-medium text-profile-ink">
					Your friend gets an SMS with your invite code. You get {rewardPoints} Chill Points once they sign up with it.
				</Text>
			</div>
			<div className="mt-[0.8rem] flex flex-col gap-[0.8rem]">
				<div className="flex h-[6.3rem] items-center justify-between gap-[1.2rem] rounded-[1.6rem] border-[0.15rem] border-dashed border-profile-ink/40 bg-profile-yellow px-[1.6rem]">
					<Text Tag="span" className="font-aktiv text-[2rem] leading-[2.4rem] font-bold tracking-[0.05em] text-profile-ink">
						{sent.code}
					</Text>
					<button
						type="button"
						onClick={copy}
						aria-label={`Copy invite code ${sent.code}`}
						className="h-[3.9rem] rounded-full bg-profile-green px-[1.6rem] font-aktiv text-[1.2rem] leading-[1.6rem] font-black whitespace-nowrap text-white uppercase"
					>
						{copied === "yes" ? "Copied" : "Copy code"}
					</button>
				</div>
				<div aria-live="polite" className="text-center">
					{copied === "no" ? (
						<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-red">Couldn’t copy. Please note the code down.</Text>
					) : (
						<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink/75">Invite code for +91 {spacedMobile(mobile)}</Text>
					)}
				</div>
			</div>
			{!sent.sms_sent && (
				<Text className="rounded-[1rem] bg-error-tint px-[1.2rem] py-[0.8rem] text-center font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-red">
					Your invite is saved, but we couldn’t send the SMS right now. Use Send reminder to try again.
				</Text>
			)}
			{canInvite && (
				<button type="button" onClick={onAnother} className={cn(greenButton, "mt-[1.2rem]")}>
					Invite another
				</button>
			)}
		</div>
	);
};

export default ReferDialog;
