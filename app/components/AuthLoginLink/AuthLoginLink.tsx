"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { loginWithLinkAction } from "@/app/actions/auth";
import AuthCard, { AuthTitle } from "@/app/components/AuthCard/AuthCard";
import { setLogin, setUserIdFromMobile, trackEvent } from "@/app/lib/analytics";
import { asset } from "@/app/lib/assets";
import Text from "@/app/ui/Text";

const title = asset("/auth/title-login.svg");

/** The OTP login: where a link that can't sign the player in (used, expired, blocked…) sends them, as TU x RJM does. */
const OTP_LOGIN = "/login";

/**
 * The WhatsApp Participate Now link, as in TU x RJM (turjm-fe LoginLink): takes the token out of the address bar
 * before anything can report it, trades it for a session, sends sso_login_success and goes home. WhatsApp sign-up
 * is already complete, so there is no sign-up screen. Runs after load, so link previews can't use up the token.
 */
const AuthLoginLink = ({ token }: { token: string }) => {
	const router = useRouter();
	const started = useRef(false); // Strict Mode runs effects twice in development; the token works once

	useEffect(() => {
		if (started.current) return;
		started.current = true;
		window.history.replaceState(null, "", OTP_LOGIN + window.location.search);
		if (!token) {
			router.replace(OTP_LOGIN);
			return;
		}
		loginWithLinkAction(token).then(
			async (res) => {
				if (!res.ok) {
					router.replace(OTP_LOGIN);
					return;
				}
				setLogin("sso", "returning");
				// Before the event, so it carries the user ID.
				await setUserIdFromMobile(res.data.mobile);
				trackEvent("sso_login_success");
				router.replace("/");
			},
			() => router.replace(OTP_LOGIN),
		);
	}, [token, router]);

	return (
		<AuthCard sparkles className="pb-[1.4rem]">
			<div className="flex flex-col items-center gap-[2.4rem] text-center">
				<AuthTitle id="auth-title" src={title} alt="Log in" />
				<div role="status">
					<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-medium tracking-[-0.02em] text-auth-ink">
						Signing you in…
					</Text>
				</div>
			</div>
		</AuthCard>
	);
};

export default AuthLoginLink;
