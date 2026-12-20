"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import { verifyOtpAction } from "@/app/actions/auth";
import AuthButton from "@/app/components/AuthButton/AuthButton";
import AuthCard, { AuthTitle } from "@/app/components/AuthCard/AuthCard";
import { OTP_LENGTH, OTP_RESEND_SECONDS, requestOtp } from "@/app/lib/auth";
import { nextQuery } from "@/app/lib/nextPath";
import { cn } from "@/app/lib/utils";
import Icon from "@/app/ui/Icon";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const titleOtp = asset("/auth/title-otp.svg");
const titleTooMany = asset("/auth/title-too-many.svg");

/** A refused code: `wrong` stays while that code is still in the box; `locked` (too many attempts) until a resend. */
type OtpState =
	| { kind: "idle" }
	| { kind: "wrong"; code: string; message: string; attemptsLeft?: number }
	| { kind: "locked"; code: string };

const WRONG_CODE = "Please enter a valid OTP.";
const EXPIRED_CODE = "This OTP has expired. Please request a new one.";

const small = "font-aktiv text-[1.2rem] leading-[1.6rem]";
const greenLink = cn(small, "font-bold text-auth-green underline underline-offset-2");

/** "+91 98687 92354" */
const formatPhone = (phone: string) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

/** The optional attempts-left count, if the API sends one with OTP_INVALID. */
const attemptsLeftOf = (data: unknown) => {
	const left = (data as { attempts_left?: unknown } | undefined)?.attempts_left;
	return typeof left === "number" ? left : undefined;
};

/** Red "!" disc and message (error / inline, Figma 3609:6520). */
const InlineError = ({ id, children, aside }: { id: string; children: string; aside?: string }) => (
	<div className="flex w-full gap-[0.8rem]">
		<span aria-hidden className="flex size-[1.6rem] shrink-0 items-center justify-center rounded-full bg-auth-error">
			<Text Tag="span" className={cn(small, "font-bold text-white")}>
				!
			</Text>
		</span>
		<Text id={id} className={cn(small, "flex-1 font-medium text-auth-error")}>
			{children}
		</Text>
		{aside && <Text className={cn(small, "font-bold whitespace-nowrap text-black")}>{aside}</Text>}
	</div>
);

type AuthOtpFormProps = {
	phone: string;
	/** Where to go after login, carried back to login by Edit number. */
	next?: string;
	className?: string;
};

/** OTP (Figma 3466:216160), OTP resend (3466:219520), OTP wrong code (3466:233822) and Too many attempts (3466:241063):
 * one 6-digit box, a "Resend in" countdown that turns into Resend, Edit number back to login, and Submit. */
const AuthOtpForm = ({ phone, next, className }: AuthOtpFormProps) => {
	const [code, setCode] = useState("");
	const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS);
	const [resending, setResending] = useState(false);
	// A resend clears a refused code; bumping the epoch drops the action's last state.
	const [epoch, setEpoch] = useState(0);

	useEffect(() => {
		if (secondsLeft <= 0) return;
		const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
		return () => clearTimeout(timer);
	}, [secondsLeft]);

	const [result, formAction, pending] = useActionState(
		async (): Promise<{ epoch: number; state: OtpState }> => {
			// On success the action redirects (sign up, or the page that sent the player to login).
			const res = await verifyOtpAction(phone, code, next);
			if (res?.ok !== false) return { epoch, state: { kind: "wrong", code, message: "Something went wrong. Please try again." } };
			if (res.code === "OTP_TOO_MANY_ATTEMPTS") return { epoch, state: { kind: "locked", code } };
			const message = res.code === "OTP_INVALID" ? WRONG_CODE : res.code === "OTP_EXPIRED" ? EXPIRED_CODE : res.message;
			return { epoch, state: { kind: "wrong", code, message, attemptsLeft: attemptsLeftOf(res.data) } };
		},
		{ epoch: 0, state: { kind: "idle" } },
	);

	const state = result.epoch === epoch ? result.state : ({ kind: "idle" } as const);
	const locked = state.kind === "locked";
	const wrong = state.kind === "wrong" && state.code === code;
	const canResend = secondsLeft <= 0 && !resending;

	const handleResend = async () => {
		setResending(true);
		await requestOtp(phone);
		setResending(false);
		setCode("");
		setEpoch((value) => value + 1);
		setSecondsLeft(OTP_RESEND_SECONDS);
	};

	const editHref = `/login?phone=${phone}${nextQuery(next)}`;

	const resendRow =
		wrong || locked ? (
			<button type="button" disabled={!canResend} onClick={handleResend} className="disabled:cursor-default">
				<Text Tag="span" className={cn(small, "font-medium", canResend ? "text-auth-ink" : "text-auth-ink/40")}>
					{canResend || locked ? "Resend OTP" : `Resend OTP in ${secondsLeft} sec`}
				</Text>
			</button>
		) : canResend ? (
			<Text className={cn(small, "font-medium text-auth-ink/70")}>
				Didn&apos;t get the code?{" "}
				<button type="button" onClick={handleResend} className={greenLink}>
					Resend
				</button>
			</Text>
		) : (
			<Text className={cn(small, "font-medium text-auth-ink/70")}>
				Didn&apos;t get the code? Resend in {secondsLeft} sec
			</Text>
		);

	return (
		<AuthCard sparkles className={cn("pb-[2rem]", className)}>
			<form action={formAction} className="flex flex-col gap-[2.4rem]">
				<div className="flex flex-col items-center gap-[0.8rem] text-center">
					<AuthTitle id="auth-title" src={locked ? titleTooMany : titleOtp} alt={locked ? "Too many attempts" : "Enter your OTP"} />
					<div className="flex flex-col items-center gap-[0.8rem]">
						<Text className={cn(small, "font-medium text-auth-ink")}>Enter the OTP sent to {formatPhone(phone)}</Text>
						<Link href={editHref} className="flex items-center gap-[0.4rem] text-auth-edit">
							<Icon name="edit" className="size-[1.4rem]" />
							<Text Tag="span" className={greenLink}>
								Edit number
							</Text>
						</Link>
					</div>
				</div>

				{locked && (
					<Text className={cn(small, "mx-auto w-[29.4rem] text-center font-medium text-auth-ink")}>
						You&apos;ve entered a wrong OTP too many times. For your safety, OTP entry is paused.
					</Text>
				)}

				<div className={cn("flex w-full flex-col items-center", wrong || locked || canResend ? "gap-[2.4rem]" : "gap-[1.6rem]")}>
					<div className="flex w-[30.4rem] max-w-full flex-col items-center gap-[1.2rem]">
						<input
							name="code"
							aria-label="OTP"
							aria-invalid={wrong || locked || undefined}
							aria-describedby={wrong || locked ? "otp-error" : undefined}
							placeholder={`Enter ${OTP_LENGTH}-digit OTP`}
							inputMode="numeric"
							autoComplete="one-time-code"
							maxLength={OTP_LENGTH}
							autoFocus
							disabled={locked}
							value={locked ? state.code : code}
							onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
							className={cn(
								"h-[4.8rem] w-full rounded-[1rem] border-[0.15rem] border-white bg-white px-[1.6rem] text-center font-aktiv text-[2rem] leading-[2.8rem] font-bold tracking-[0.6em] indent-[0.6em] text-auth-ink shadow-[inset_0_0.2rem_0.4rem_rgba(11,94,46,0.16),0_0.1rem_0_rgba(255,255,255,0.6)] outline-none placeholder-shown:text-left placeholder-shown:indent-0 placeholder:text-[1.6rem] placeholder:leading-[2.4rem] placeholder:font-medium placeholder:tracking-normal placeholder:text-auth-ink/50 focus:border-auth-green",
								wrong && "h-[5.2rem] rounded-[1.2rem] border-[0.2rem] border-auth-error shadow-none focus:border-auth-error",
								locked && "h-[5.2rem] rounded-[1.2rem] border-auth-ink/20 bg-auth-ink/6 text-auth-ink/40 shadow-none",
							)}
						/>
						{wrong && (
							<InlineError
								id="otp-error"
								aside={state.attemptsLeft !== undefined ? `${state.attemptsLeft} attempt${state.attemptsLeft === 1 ? "" : "s"} left` : undefined}
							>
								{state.message}
							</InlineError>
						)}
						{locked && <InlineError id="otp-error">Too many incorrect attempts. Please request a new OTP.</InlineError>}
						{resendRow}
					</div>
					{locked ? (
						<AuthButton href="/">Back to home</AuthButton>
					) : (
						<AuthButton disabled={code.length < OTP_LENGTH || pending} className={cn(pending && "opacity-70")}>
							Submit
						</AuthButton>
					)}
				</div>
			</form>
		</AuthCard>
	);
};

export default AuthOtpForm;
