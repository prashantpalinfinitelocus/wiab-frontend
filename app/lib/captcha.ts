"use client";

/** reCAPTCHA v3, only when NEXT_PUBLIC_RECAPTCHA_SITE_KEY is set; otherwise every token is "" and the API's captcha is off. */

type Grecaptcha = { ready: (cb: () => void) => void; execute: (key: string, opts: { action: string }) => Promise<string> };

const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";
let loading: Promise<Grecaptcha> | undefined;

function load(): Promise<Grecaptcha> {
	loading ??= new Promise((resolve, reject) => {
		const s = document.createElement("script");
		s.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
		s.async = true;
		s.onload = () => {
			const g = (window as unknown as { grecaptcha: Grecaptcha }).grecaptcha;
			g.ready(() => resolve(g));
		};
		s.onerror = () => {
			loading = undefined;
			reject(new Error("captcha failed to load"));
		};
		document.head.appendChild(s);
	});
	return loading;
}

export async function captchaToken(action: "login" | "game_start" | "refer"): Promise<string> {
	if (!siteKey) return "";
	try {
		const g = await load();
		return await g.execute(siteKey, { action });
	} catch {
		return "";
	}
}

/** Loads reCAPTCHA ahead (from the lobby), so the first token doesn't wait for the script. */
export function warmCaptcha() {
	if (siteKey) void load().catch(() => {});
}
