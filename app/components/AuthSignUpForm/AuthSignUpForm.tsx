"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import AuthAvatarPicker from "@/app/components/AuthAvatarPicker/AuthAvatarPicker";
import AuthButton from "@/app/components/AuthButton/AuthButton";
import AuthCard, { AuthTitle } from "@/app/components/AuthCard/AuthCard";
import AuthField from "@/app/components/AuthField/AuthField";
import { isValidEmail, isValidName, signUp } from "@/app/lib/auth";
import { currentNext } from "@/app/lib/nextPath";
import { clearInvite, INVITE_INVALID, isValidInviteCode, normalizeInvite, storeInvite, useStoredInvite } from "@/app/lib/referral";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const title = asset("/auth/title-signup.svg");

type SignUpState = {
	values: { name: string; email: string; terms: boolean };
	errors: { name?: string; email?: string; terms?: boolean; invite?: string };
};

const initialState: SignUpState = { values: { name: "", email: "", terms: false }, errors: {} };

const linkClassName = "font-bold text-auth-green underline underline-offset-2";

/** Sign up (Figma 3466:222881), Avatar picker (3466:226246) and Sign up error (3466:237192): avatar, name, the
 * verified mobile number (read-only),
 * email (optional), an optional invite code (prefilled from an invite link) and the 18+ / terms consent. */
const AuthSignUpForm = ({ phone, className }: { phone: string; className?: string }) => {
	// The invite code field shows the invite link's code until the player types (or submits).
	const storedInvite = useStoredInvite();
	const [typedInvite, setTypedInvite] = useState<string | null>(null);
	const invite = typedInvite ?? storedInvite;

	const [state, formAction, pending] = useActionState(
		async (_prev: SignUpState, formData: FormData): Promise<SignUpState> => {
			const values = {
				name: String(formData.get("name") ?? ""),
				email: String(formData.get("email") ?? ""),
				terms: formData.get("terms") === "on",
			};
			const inviteCode = normalizeInvite(String(formData.get("invite") ?? ""));
			const errors: SignUpState["errors"] = {
				name: !values.name.trim() ? "Please enter your full name." : isValidName(values.name) ? undefined : "Please enter a valid name.",
				email: !values.email.trim() || isValidEmail(values.email) ? undefined : "Please enter a valid email ID.",
				terms: !values.terms || undefined,
				invite: !inviteCode || isValidInviteCode(inviteCode) ? undefined : INVITE_INVALID,
			};
			if (errors.name || errors.email || errors.terms || errors.invite) return { values, errors };

			// On success the action redirects to the page that sent the player to login (or home), so nothing after
			// it runs: forget the link's code first, and keep it again if the sign up fails.
			const linkCode = storedInvite;
			clearInvite();
			const result = await signUp({
				name: values.name.trim(),
				phone,
				email: values.email.trim(),
				avatar: String(formData.get("avatar") ?? ""),
				inviteCode,
			}, currentNext());
			if (linkCode) storeInvite(linkCode);
			if (result.inviteError) return { values, errors: { invite: result.inviteError } };
			return {
				values,
				errors: result.emailTaken ? { email: "This email ID is already in use." } : { name: result.message ?? "Please try again." },
			};
		},
		initialState,
	);

	const { values, errors } = state;

	return (
		<AuthCard className={cn("pb-[2.8rem]", className)}>
			<form
				action={formAction}
				// Pin the field's value: the submit clears the stored link code.
				onSubmit={() => setTypedInvite(invite)}
				noValidate
				className="flex flex-col items-center gap-[2.4rem]"
			>
				<div className="flex flex-col items-center gap-[1.2rem]">
					<div className="flex flex-col items-center gap-[0.4rem]">
						<AuthTitle id="auth-title" src={title} alt="Sign up" />
						<Text className="w-[22.2rem] text-center font-aktiv text-[1.4rem] leading-[1.64rem] font-medium text-auth-ink">
							Set up once, collect rewards every day
						</Text>
					</div>
					<AuthAvatarPicker name="avatar" />
				</div>

				<div className="flex w-full flex-col gap-[1.6rem]">
					<AuthField
						name="name"
						placeholder="Full name*"
						required
						autoComplete="name"
						defaultValue={values.name}
						error={errors.name}
					/>
					<AuthField name="phone" placeholder="Mobile Number" type="tel" value={`+91-${phone}`} locked />
					<AuthField
						name="email"
						placeholder="Email ID (optional)"
						type="email"
						inputMode="email"
						autoComplete="email"
						defaultValue={values.email}
						error={errors.email}
					/>
					<AuthField
						name="invite"
						placeholder="Invite code (optional)"
						autoComplete="off"
						maxLength={8}
						value={invite}
						onChange={(e) => setTypedInvite(normalizeInvite(e.target.value))}
						error={errors.invite}
					/>
					<label className="flex w-full gap-[0.8rem]">
						<span className="flex w-[2rem] shrink-0 justify-center pt-[0.2rem]">
							<input
								type="checkbox"
								name="terms"
								defaultChecked={values.terms}
								aria-invalid={errors.terms || undefined}
								className={cn(
									"size-[1.2rem] shrink-0 appearance-none rounded-[0.2rem] border border-auth-box checked:border-auth-green checked:bg-auth-green checked:shadow-[inset_0_0_0_0.2rem_white]",
									errors.terms && "border-auth-red",
								)}
							/>
						</span>
						<Text className="flex-1 font-aktiv text-[1.2rem] leading-[1.6rem] text-auth-ink">
							I hereby state that I am older than 18 years of age and agree to the{" "}
							<Link href="/terms" className={linkClassName}>
								*T&amp;Cs
							</Link>{" "}
							and{" "}
							<Link href="/privacy" className={linkClassName}>
								privacy policy
							</Link>
						</Text>
					</label>
				</div>

				<AuthButton disabled={pending} className={cn(pending && "opacity-70")}>
					Submit
				</AuthButton>
			</form>
		</AuthCard>
	);
};

export default AuthSignUpForm;
