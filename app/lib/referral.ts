"use client";

/** Refer a friend (contract: referral module). The browser never calls the API: each helper calls a Server Action.
 *
 * An invite link is `/?invite=CODE`. The home page keeps the code in localStorage (`wiab_invite`) so the sign-up
 * form, and Profile's "Have an invite code?", prefill it; it is cleared once a code is applied.
 */

import { useSyncExternalStore } from "react";

import { applyInviteAction, markReferralsSeenAction, remindReferralAction, sendReferralAction } from "@/app/actions/referral";
import type { TicketState } from "@/app/components/InviteTickets/InviteTickets";
import type { Referral } from "@/app/lib/api-types";
import { isValidMobile } from "@/app/lib/auth";
import { captchaToken } from "@/app/lib/captcha";

export const INVITE_KEY = "wiab_invite";

/** Upper case, letters and digits only. Codes are 8 characters; the API decides which are real. */
export const normalizeInvite = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);

export const isValidInviteCode = (code: string) => /^[A-Z0-9]{8}$/.test(normalizeInvite(code));

export const INVITE_INVALID = "This invite code isn't valid. Please check and try again.";

/** Client check of the friend's number before the API sees it. "" when it's fine. */
export const mobileError = (mobile: string) => {
	if (!mobile) return "Please enter your friend’s mobile number";
	return isValidMobile(mobile) ? "" : INVALID_NUMBER;
};

/** Figma I5 (3773:24254). */
export const INVALID_NUMBER = "Invalid number.";

/** "98765 43210" as the player types. */
export const spacedMobile = (digits: string) => (digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits);

/** "+91-XXXXXX6246" from the API → "+91 XXXXXX6246". */
export const maskedMobile = (masked: string) => masked.replace(/^\+91-?/, "+91 ");

/** Copy for a failed referral, by API code (Figma I5 to I7). The API says "already referred" for anyone's invite, so
 * "by you" only shows when the number is in the player's own list (matched on the unmasked last four digits). */
export const inviteErrorFor = (res: { code: string; message: string }, mobile: string, own: Referral[]) => {
	switch (res.code) {
		case "INVALID_MOBILE":
			return INVALID_NUMBER;
		case "REFER_ALREADY_REFERRED":
			return own.some((r) => r.mobile.endsWith(mobile.slice(-4))) ? "This number is already invited by you." : res.message;
		case "REFER_ALREADY_MEMBER":
			return "This number is already registered on Sprite®. Try another friend’s number.";
		default:
			return res.message;
	}
};

/** IST calendar day, the API's referral day. */
const istDay = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(iso));

/** Today's tickets: the referrals sent today (oldest first, joined or waiting), then the invites left. */
export const todayTickets = (referrals: Referral[], dailyLimit: number, leftToday: number, now = new Date()) => {
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
	const used = Math.max(0, Math.min(dailyLimit, dailyLimit - leftToday));
	const sentToday = referrals
		.filter((r) => !Number.isNaN(new Date(r.referred_at).getTime()) && istDay(r.referred_at) === today)
		.sort((a, b) => a.referred_at.localeCompare(b.referred_at))
		.slice(0, used)
		.map((r): TicketState => (r.status === "accepted" ? "joined" : "sent"));
	while (sentToday.length < used) sentToday.push("sent");
	return [...sentToday, ...Array.from({ length: dailyLimit - used }, (): TicketState => "open")];
};

// localStorage access never throws (private mode, storage disabled).
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export function readInvite(): string {
	try {
		return normalizeInvite(localStorage.getItem(INVITE_KEY) ?? "");
	} catch {
		return "";
	}
}

export function storeInvite(code: string) {
	const clean = normalizeInvite(code);
	if (!clean) return;
	try {
		localStorage.setItem(INVITE_KEY, clean);
	} catch {}
	notify();
}

export function clearInvite() {
	try {
		localStorage.removeItem(INVITE_KEY);
	} catch {}
	notify();
}

const subscribe = (fn: () => void) => {
	listeners.add(fn);
	window.addEventListener("storage", fn);
	return () => {
		listeners.delete(fn);
		window.removeEventListener("storage", fn);
	};
};

/** The invite code from an invite link ("" on the server and when there is none). */
export const useStoredInvite = () => useSyncExternalStore(subscribe, readInvite, () => "");

type Fail = { ok: false; code: string; message: string };

/** Refers a friend's number (with a captcha token). */
export async function sendReferral(mobile: string) {
	return sendReferralAction(mobile, await captchaToken("refer"));
}

export async function remindReferral(id: string) {
	return remindReferralAction(id);
}

/** Applies an invite code from Profile; clears the stored link code once it's applied. */
export async function applyInvite(code: string): Promise<{ ok: true } | Fail> {
	const res = await applyInviteAction(normalizeInvite(code));
	if (!res.ok) return { ok: false, code: res.code, message: res.message };
	clearInvite();
	return { ok: true };
}

export async function markReferralsSeen() {
	await markReferralsSeenAction();
}
