/** Login / OTP / sign up (Figma 791:6534).
 *
 * The browser never calls the backend: each function calls a Server Action, which
 * talks to the Go API from the Next server and keeps the session in httpOnly cookies.
 *
 * QA numbers 9999222200 and 9999222201 log in with OTP 808080 outside production
 * (no SMS is sent). Any other number gets a real SMS when the API's OTP_PROVIDER is infobip.
 */

import { logoutAction, requestOtpAction, signUpAction, verifyOtpAction } from "@/app/actions/auth";
import { captchaToken } from "@/app/lib/captcha";

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

export const isValidMobile = (phone: string) => /^[6-9]\d{9}$/.test(phone);

export const isValidName = (name: string) => /^[\p{L}][\p{L} .'-]{1,49}$/u.test(name.trim());

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

/** Sends an OTP to the number. `message` explains a refusal (rate limit, invalid number). */
export async function requestOtp(phone: string): Promise<{ ok: boolean; message?: string }> {
	const res = await requestOtpAction(phone, await captchaToken("login"));
	return res.ok ? { ok: true } : { ok: false, message: res.message };
}

/** Checks the code. `isNewUser` decides whether sign up comes next. */
/** Checks the code. On success the action redirects (sign up for a new player, else `next` or home), so only failures return. */
export async function verifyOtp(phone: string, code: string, next?: string): Promise<{ ok: false; message: string }> {
	const res = await verifyOtpAction(phone, code, next);
	return { ok: false, message: res?.ok === false ? res.message : "Something went wrong. Please try again." };
}

export type SignUpDetails = {
	name: string;
	phone: string;
	email: string;
	avatar: string;
	/** Optional invite code from a friend; "" for none. */
	inviteCode?: string;
};

/** Completes the account (the OTP step already created it). The form only submits after the terms tick. */
/** On success the action redirects to `next` (or home), so only failures return. `inviteError` is the message
 * for the invite code field (an invalid code fails the whole sign up). */
export async function signUp(
	details: SignUpDetails,
	next?: string,
): Promise<{ ok: false; emailTaken?: boolean; inviteError?: string; message?: string }> {
	const res = await signUpAction({
		name: details.name,
		email: details.email,
		avatar: details.avatar || "face-1",
		acceptedTerms: true,
		inviteCode: details.inviteCode,
	}, next);
	if (res?.ok !== false) return { ok: false, message: "Something went wrong. Please try again." };
	if (res.code.startsWith("INVITE_")) return { ok: false, inviteError: res.message };
	return { ok: false, emailTaken: res.code === "EMAIL_TAKEN", message: res.message };
}

/** Ends the session on the server and clears the cookies. */
export async function logout(): Promise<void> {
	await logoutAction();
}
