"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";

import AuthButton from "@/app/components/AuthButton/AuthButton";
import AuthCard, { AuthTitle } from "@/app/components/AuthCard/AuthCard";
import AuthField from "@/app/components/AuthField/AuthField";
import { isValidMobile, requestOtp } from "@/app/lib/auth";
import { currentNext, nextQuery } from "@/app/lib/nextPath";
import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";
import { asset } from "@/app/lib/assets";

const title = asset("/auth/title-login.svg");

type LoginState = { error?: string };

const INVALID_MOBILE = "Please enter a valid 10-digit mobile number";

type AuthLoginFormProps = {
	/** The number to start from: OTP's Edit number comes back with it (Login filled). */
	defaultPhone?: string;
	className?: string;
};

/** Login (Figma 3466:209461), Login filled (3466:212811) and Login error (3466:230471): mobile number, then Get OTP.
 * The button works once a number is typed; an invalid number shows the error under the field. */
const AuthLoginForm = ({ defaultPhone = "", className }: AuthLoginFormProps) => {
	const router = useRouter();
	const [phone, setPhone] = useState(defaultPhone);

	const [state, formAction, pending] = useActionState(async (): Promise<LoginState> => {
		if (!isValidMobile(phone)) return { error: INVALID_MOBILE };
		const { ok, message } = await requestOtp(phone);
		if (!ok) return { error: message ?? INVALID_MOBILE };
		router.push(`/login/otp?phone=${phone}${nextQuery(currentNext())}`);
		return {};
	}, {});

	return (
		<AuthCard sparkles className={cn("pb-[1.4rem]", className)}>
			<form action={formAction} className="flex flex-col gap-[2.4rem]">
				<div className="flex flex-col items-center gap-[0.4rem] text-center">
					<AuthTitle id="auth-title" src={title} alt="Log in" />
					{!state.error && (
						<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium tracking-[-0.02em] text-auth-ink">
							Save your points and get into today’s Lolla drops
						</Text>
					)}
				</div>
				<div className="flex w-full flex-col gap-[1.6rem]">
					<AuthField
						name="phone"
						placeholder="Mobile number*"
						required
						type="tel"
						inputMode="numeric"
						autoComplete="tel-national"
						maxLength={10}
						value={phone}
						onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))}
						error={state.error}
					/>
					<AuthButton disabled={!phone || pending} className={cn(pending && "opacity-70")}>
						Get OTP
					</AuthButton>
				</div>
			</form>
		</AuthCard>
	);
};

export default AuthLoginForm;
