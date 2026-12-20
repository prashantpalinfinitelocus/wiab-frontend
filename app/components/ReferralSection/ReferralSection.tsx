"use client";

import { useRef, useState } from "react";

import InviteCodeForm from "@/app/components/InviteCodeForm/InviteCodeForm";
import InviteTickets from "@/app/components/InviteTickets/InviteTickets";
import ProfileAccordion from "@/app/components/ProfileAccordion/ProfileAccordion";
import { FieldError } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import ReferDialog, { greenButton, limitMessage } from "@/app/components/ReferDialog/ReferDialog";
import ReferralList from "@/app/components/ReferralList/ReferralList";
import type { Referral, ReferralSent, Referrals } from "@/app/lib/api-types";
import { remindReferral, todayTickets } from "@/app/lib/referral";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const userPlus = asset("/profile2/ic-user-plus.svg");

type ReferralSectionProps = {
	className?: string;
	referrals: Referrals;
	open: boolean;
	onToggle: () => void;
};

const body = "font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-profile-ink";
const outlineButton =
	"flex h-[4.8rem] min-w-0 flex-1 items-center justify-center rounded-full border-2 border-profile-ink font-aktiv text-[1.6rem] leading-[1.88rem] font-black whitespace-nowrap text-profile-ink uppercase disabled:opacity-40";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Profile's Invite a friend (Figma 3835:19997 none yet, 3835:20771 one sent, 3805:29517 joined and pending): today's
 * tickets, the invites list, SEND REMINDER and INVITE ANOTHER, and the Invite friends and Have an invite code? sheets.
 * Starts from GET /referrals and updates from each action's reply. */
const ReferralSection = ({ className, referrals: initial, open, onToggle }: ReferralSectionProps) => {
	const [leftToday, setLeftToday] = useState(initial.left_today);
	const [list, setList] = useState<Referral[]>(initial.referrals);
	const [sheet, setSheet] = useState<"" | "invite" | "code">("");
	const [appliedCode, setAppliedCode] = useState(initial.invite.applied ? initial.invite.code : "");
	const [reminding, setReminding] = useState(false);
	const [notice, setNotice] = useState<{
		message: string;
		error: boolean;
	} | null>(null);
	const opener = useRef<HTMLButtonElement | null>(null);

	const limit = initial.daily_limit;
	const reward = initial.reward_points;
	const tickets = todayTickets(list, limit, leftToday);
	const joined = list.filter((r) => r.status === "accepted").length;
	const pending = list.length - joined;
	const remindable = list.filter((r) => r.status === "pending" && r.can_remind);

	const openSheet = (which: "invite" | "code", button: HTMLButtonElement) => {
		opener.current = button;
		setSheet(which);
	};
	const closeSheet = () => {
		setSheet("");
		opener.current?.focus();
	};
	const onSent = (sent: ReferralSent) => {
		setLeftToday(sent.left_today);
		setList((rows) => [sent.referral, ...rows.filter((r) => r.id !== sent.referral.id)]);
	};

	/** One SEND REMINDER for every pending friend the API still lets the player remind. */
	const remindAll = async () => {
		if (reminding || remindable.length === 0) return;
		setReminding(true);
		setNotice(null);
		let sent = 0;
		let failure = "";
		for (const referral of remindable) {
			const res = await remindReferral(referral.id);
			if (!res.ok) {
				failure ||= res.message;
				continue;
			}
			setList((rows) => rows.map((r) => (r.id === res.data.referral.id ? res.data.referral : r)));
			if (res.data.sms_sent) sent++;
			else failure ||= "We couldn’t send the SMS right now. Please try again later.";
		}
		setReminding(false);
		setNotice(
			sent > 0
				? {
						message: `Reminder sent to ${plural(sent, "friend", "friends")}.`,
						error: false,
					}
				: { message: failure, error: true },
		);
	};

	const summary = [joined > 0 && plural(joined, "friend joined", "friends joined"), pending > 0 && plural(pending, "invite pending", "invites pending")]
		.filter(Boolean)
		.join(", ");

	return (
		<>
			<ProfileAccordion
				className={className}
				icon={userPlus}
				title="Invite a friend"
				subtitle={`${leftToday} of ${limit} invites left today`}
				open={open}
				onToggle={onToggle}
			>
				<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium text-profile-ink">
					Invite a friend to Sprite®. When they join, you get {reward} Chill Points.
				</Text>
				<InviteTickets tickets={tickets} rewardPoints={reward} />

				{list.length === 0 ? (
					<>
						<Text className="text-center font-aktiv text-[1.4rem] leading-[2rem] font-bold text-profile-ink">
							No invites yet. Your first friend is {reward} Chill Points away.
						</Text>
						<button
							type="button"
							disabled={leftToday <= 0}
							onClick={(e) => openSheet("invite", e.currentTarget)}
							className={cn(greenButton, "disabled:opacity-40")}
						>
							Invite a friend
						</button>
					</>
				) : (
					<>
						<div className="flex flex-col gap-[0.8rem]">
							<Text className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold text-profile-ink">{summary}</Text>
							<ReferralList referrals={list} className="max-h-[32rem] overflow-y-auto" />
						</div>
						<div className="flex flex-col gap-[0.8rem]">
							<div className="flex gap-[1.2rem]">
								{pending > 0 && (
									<button type="button" onClick={remindAll} disabled={reminding || remindable.length === 0} className={outlineButton}>
										{reminding ? "Sending…" : "Send reminder"}
									</button>
								)}
								<button
									type="button"
									disabled={leftToday <= 0}
									onClick={(e) => openSheet("invite", e.currentTarget)}
									className={cn(greenButton, "h-[4.8rem] min-w-0 flex-1 whitespace-nowrap disabled:opacity-40")}
								>
									Invite another
								</button>
							</div>
							<div aria-live="polite">
								{notice && (
									<Text className={cn("font-aktiv text-[1.2rem] leading-[1.6rem] font-bold", notice.error ? "text-profile-red" : "text-profile-green")}>
										{notice.message}
									</Text>
								)}
							</div>
						</div>
					</>
				)}

				{leftToday <= 0 && <FieldError tone="info" message={limitMessage(limit)} />}
				<Text className={cn(body, "text-center")}>{limit} invites a day. Each invite works once, for one new number.</Text>
				{appliedCode ? (
					<Text className={cn(body, "text-center font-bold text-profile-green")}>Invite code {appliedCode} applied</Text>
				) : (
					<button
						type="button"
						onClick={(e) => openSheet("code", e.currentTarget)}
						className={cn(body, "self-center font-bold underline underline-offset-[0.3rem]")}
					>
						Have an invite code?
					</button>
				)}
			</ProfileAccordion>

			<ReferDialog
				open={sheet === "invite"}
				onClose={closeSheet}
				rewardPoints={reward}
				dailyLimit={limit}
				leftToday={leftToday}
				tickets={tickets}
				referrals={list}
				onSent={onSent}
				onLimit={() => setLeftToday(0)}
			/>
			{!initial.invite.applied && <InviteCodeForm open={sheet === "code"} onClose={closeSheet} onApplied={setAppliedCode} />}
		</>
	);
};

export default ReferralSection;
