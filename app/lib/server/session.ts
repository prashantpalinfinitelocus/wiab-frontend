import "server-only";

import { cookies } from "next/headers";

import { serverEnv } from "./env";

const ACCESS_COOKIE = "wiab_at";
const REFRESH_COOKIE = "wiab_rt";
/** When this browser last logged in: readable by page scripts, it holds no secret. Intro animations play once per
 * login (app/lib/seenOnce.ts), so a new value makes them play again. */
const LOGIN_COOKIE = "wiab_login_at";
/** A year: the stamp only has to outlive the session it marks. */
const LOGIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The /game page's guest pass (play without logging in). Scoped to /game, so no other page sees it and its
 * Server Actions (POSTs to /game) still do. */
const GUEST_COOKIE = "wiab_guest";
export const GUEST_PATH = "/game";

export type GuestPass = { access_token: string; access_expires_at: string };

export type SessionTokens = {
	access_token: string;
	access_expires_at: string;
	refresh_token: string;
	refresh_expires_at: string;
};

const base = () => ({ httpOnly: true, sameSite: "lax" as const, secure: serverEnv.secureCookies, path: "/" });

/** Tokens live in httpOnly cookies only: page scripts can never read them. */
export async function writeSession(tokens: SessionTokens): Promise<void> {
	const jar = await cookies();
	jar.set(ACCESS_COOKIE, tokens.access_token, { ...base(), expires: new Date(tokens.access_expires_at) });
	jar.set(REFRESH_COOKIE, tokens.refresh_token, { ...base(), expires: new Date(tokens.refresh_expires_at) });
}

/** Marks a fresh login (OTP verified), not a token refresh. */
export async function markLogin(): Promise<void> {
	(await cookies()).set(LOGIN_COOKIE, String(Date.now()), { sameSite: "lax", secure: serverEnv.secureCookies, path: "/", maxAge: LOGIN_COOKIE_MAX_AGE });
}

export async function clearSession(): Promise<void> {
	const jar = await cookies();
	jar.set(ACCESS_COOKIE, "", { ...base(), maxAge: 0 });
	jar.set(REFRESH_COOKIE, "", { ...base(), maxAge: 0 });
}

export async function readAccessToken(): Promise<string | undefined> {
	return (await cookies()).get(ACCESS_COOKIE)?.value || undefined;
}

export async function readRefreshToken(): Promise<string | undefined> {
	return (await cookies()).get(REFRESH_COOKIE)?.value || undefined;
}

export async function hasSession(): Promise<boolean> {
	return Boolean((await readAccessToken()) || (await readRefreshToken()));
}

export async function writeGuestPass(pass: GuestPass): Promise<void> {
	(await cookies()).set(GUEST_COOKIE, pass.access_token, { ...base(), path: GUEST_PATH, expires: new Date(pass.access_expires_at) });
}

export async function readGuestToken(): Promise<string | undefined> {
	return (await cookies()).get(GUEST_COOKIE)?.value || undefined;
}
