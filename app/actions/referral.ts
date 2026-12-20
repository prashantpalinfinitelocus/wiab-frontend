"use server";

import { backend, run } from "@/app/lib/server/api";
import type { ReferralSent, ReminderSent } from "@/app/lib/api-types";

const ID = /^[\w-]{1,64}$/;

/** Refers a friend's 10-digit mobile; the API sends them an SMS with the player's invite link. */
export async function sendReferralAction(mobile: string, captchaToken = "") {
	return run(() =>
		backend<ReferralSent>("/referrals", {
			method: "POST",
			auth: true,
			refresh: true,
			body: { mobile: String(mobile).replace(/\D/g, "").slice(-10), captcha_token: captchaToken },
		}),
	);
}

/** Re-sends the invite SMS to a friend who hasn't joined yet. */
export async function remindReferralAction(id: string) {
	return run(async () => {
		if (!ID.test(id)) throw new Error("bad referral id");
		return backend<ReminderSent>(`/referrals/${id}/remind`, { method: "POST", auth: true, refresh: true });
	});
}

/** Applies the invite code a friend sent the player (after sign up, from Profile). */
export async function applyInviteAction(code: string) {
	return run(() =>
		backend<{ applied: boolean }>("/referrals/apply", {
			method: "POST",
			auth: true,
			refresh: true,
			body: { code: String(code).trim().toUpperCase().slice(0, 16) },
		}),
	);
}

/** The referrer saw the "your friend joined" notice. */
export async function markReferralsSeenAction() {
	return run(() => backend<{ ok: boolean }>("/referrals/seen", { method: "POST", auth: true, refresh: true }));
}
