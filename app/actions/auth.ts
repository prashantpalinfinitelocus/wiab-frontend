"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { nextQuery, safeNext } from "@/app/lib/nextPath";
import { backend, run } from "@/app/lib/server/api";
import { clearSession, markLogin, readRefreshToken, writeSession, type SessionTokens } from "@/app/lib/server/session";
import type { User } from "@/app/lib/api-types";

/** Signing in or out changes every page: drop all of them from the browser's router cache. */
const forgetCachedPages = () => revalidatePath("/", "layout");

type Session = SessionTokens & { is_new_user: boolean; user: User };

/** Sends an OTP. captchaToken is a reCAPTCHA v3 token once keys are configured. */
export async function requestOtpAction(mobile: string, captchaToken = "") {
	return run(() => backend<{ message: string }>("/auth/otp/request", { method: "POST", body: { mobile, captcha_token: captchaToken } }));
}

/**
 * Verifies the OTP and stores the session in httpOnly cookies, then redirects: to sign up for a new
 * player, else to `next` (or home). Redirecting here, not in the browser, renders the target fresh
 * with the new session; the client router may still hold pages it rendered while signed out.
 */
export async function verifyOtpAction(mobile: string, otp: string, next?: string) {
	const res = await run(async () => {
		const session = await backend<Session>("/auth/otp/verify", { method: "POST", body: { mobile, otp } });
		await writeSession(session);
		await markLogin();
		return { isNewUser: session.is_new_user };
	});
	if (!res.ok) return res;
	const target = safeNext(next);
	forgetCachedPages();
	redirect(res.data.isNewUser ? `/signup?phone=${mobile}${nextQuery(target)}` : (target ?? "/"));
}

/**
 * Signs in with a WhatsApp Participate Now link (/login/<token>): the one-time token becomes a session in httpOnly
 * cookies. WhatsApp sign-up is already complete, so there is no sign-up step: the page sends the SSO event and goes
 * home. Returns the mobile for the event's hashed user_id.
 */
export async function loginWithLinkAction(token: string) {
	const res = await run(async () => {
		const session = await backend<Session>("/auth/login-link", { method: "POST", body: { token } });
		await writeSession(session);
		await markLogin();
		return { mobile: session.user.mobile };
	});
	if (res.ok) forgetCachedPages();
	return res;
}

/** Completes the profile, then redirects to `next` (or home). A non-empty `inviteCode` is applied with it; an
 * invalid one fails the sign up with an INVITE_* code. */
export async function signUpAction(
	details: { name: string; email: string; avatar: string; acceptedTerms: boolean; inviteCode?: string },
	next?: string,
) {
	const res = await run(() =>
		backend<User>("/me/signup", {
			method: "POST",
			auth: true,
			refresh: true,
			body: {
				name: details.name,
				email: details.email,
				avatar: details.avatar,
				accepted_terms: details.acceptedTerms,
				invite_code: String(details.inviteCode ?? "").trim().toUpperCase().slice(0, 16),
			},
		}),
	);
	if (!res.ok) return res;
	forgetCachedPages();
	redirect(safeNext(next) ?? "/");
}

export async function logoutAction() {
	const refresh = await readRefreshToken();
	if (refresh) await run(() => backend("/auth/logout", { method: "POST", body: { refresh_token: refresh } }));
	await clearSession();
	forgetCachedPages();
	redirect("/");
}
