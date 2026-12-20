"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";

import InviteSheet from "@/app/components/InviteSheet/InviteSheet";
import { FieldError } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import { greenButton } from "@/app/components/ReferDialog/ReferDialog";
import { applyInvite, clearInvite, INVITE_INVALID, isValidInviteCode, normalizeInvite, useStoredInvite } from "@/app/lib/referral";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const headingCode = asset("/profile2/h-have-code.svg");
const ticket = asset("/profile2/ic-ticket.svg");

type InviteCodeFormProps = {
	className?: string;
	open: boolean;
	onClose: () => void;
	/** The code went through (or was already applied). */
	onApplied: (code: string) => void;
};

/** Have an invite code? (Figma 3773:25466): the code a friend sent, applied after sign up, then VERIFY. An invite
 * link's code (kept by InviteCapture) is filled in. */
const InviteCodeForm = ({ className, open, onClose, onApplied }: InviteCodeFormProps) => {
	const titleId = useId();
	const inputId = useId();
	const errorId = useId();
	const stored = useStoredInvite();
	// null: the player hasn't typed, so show the code from an invite link.
	const [typed, setTyped] = useState<string | null>(null);
	const [error, setError] = useState("");
	const [pending, setPending] = useState(false);
	const [applied, setApplied] = useState("");
	const code = typed ?? stored;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		if (pending) return;
		if (!isValidInviteCode(code)) {
			setError(code ? INVITE_INVALID : "Please enter an invite code");
			return;
		}
		setPending(true);
		const res = await applyInvite(code);
		setPending(false);
		if (res.ok || res.code === "INVITE_ALREADY_APPLIED") {
			if (!res.ok) clearInvite();
			setApplied(normalizeInvite(code));
			onApplied(normalizeInvite(code));
		} else setError(res.message);
	};

	return (
		<InviteSheet
			className={className}
			open={open}
			onClose={onClose}
			heading={{ src: headingCode, alt: "Have an invite code?", id: titleId }}
			intro={
				<Text className="font-aktiv text-[1.6rem] leading-[2.4rem] font-medium text-ink-soft">
					Got an invite from a friend? Enter the code from your invite to join them on Sprite® What’s in a bottle.
				</Text>
			}
		>
			<span className="flex size-[6.4rem] items-center justify-center self-center rounded-full bg-profile-yellow">
				<Image src={ticket} alt="" className="size-[2.8rem]" />
			</span>
			{applied ? (
				<div className="flex flex-col gap-[1.6rem]">
					<Text className="text-center font-aktiv text-[1.6rem] leading-[2.4rem] font-bold text-profile-ink">Invite code {applied} applied</Text>
					<button type="button" onClick={onClose} className={greenButton}>
						Done
					</button>
				</div>
			) : (
				<form onSubmit={submit} noValidate className="flex flex-col gap-[1.6rem] pt-[0.4rem]">
					<div className="flex flex-col gap-[1.2rem]">
						<label htmlFor={inputId} className="font-aktiv text-[1.6rem] leading-[1.6rem] font-bold text-profile-ink">
							Invite code
						</label>
						<input
							id={inputId}
							placeholder="Enter invite code"
							autoComplete="off"
							autoCapitalize="characters"
							spellCheck={false}
							maxLength={8}
							value={code}
							onChange={(e) => {
								setTyped(normalizeInvite(e.target.value));
								setError("");
							}}
							aria-invalid={error ? true : undefined}
							aria-describedby={error ? errorId : undefined}
							className={cn(
								"h-[5.2rem] w-full rounded-[1.2rem] border border-profile-ink/20 bg-white px-[1.6rem] font-aktiv text-[1.6rem] leading-[2.4rem] font-medium tracking-[0.04em] text-profile-ink uppercase outline-none placeholder:tracking-normal placeholder:text-profile-ink/50 placeholder:normal-case focus:border-profile-green",
								error && "border-profile-red focus:border-profile-red",
							)}
						/>
						<div aria-live="polite">{error && <FieldError id={errorId} message={error} />}</div>
					</div>
					<button type="submit" disabled={pending} className={cn(greenButton, "disabled:opacity-40")}>
						{pending ? "Verifying…" : "Verify"}
					</button>
				</form>
			)}
		</InviteSheet>
	);
};

export default InviteCodeForm;
