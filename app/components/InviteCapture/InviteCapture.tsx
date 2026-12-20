"use client";

import { useEffect } from "react";

import { storeInvite } from "@/app/lib/referral";

/** Home's invite link (`/?invite=CODE`): keeps the code for the sign-up form and Profile, then tidies the URL.
 * Renders nothing. */
const InviteCapture = () => {
	useEffect(() => {
		const url = new URL(window.location.href);
		const code = url.searchParams.get("invite");
		if (code === null) return;
		storeInvite(code);
		url.searchParams.delete("invite");
		window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
	}, []);
	return null;
};

export default InviteCapture;
