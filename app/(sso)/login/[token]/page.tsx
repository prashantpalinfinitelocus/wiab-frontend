import type { Metadata } from "next";
import { Suspense } from "react";

import AuthLoginLink from "@/app/components/AuthLoginLink/AuthLoginLink";
import AuthOverlay from "@/app/components/AuthOverlay/AuthOverlay";

/** A Participate Now token: 32 random bytes in hex (wiab-be domain.LoginLinkTokenBytes). */
const TOKEN = /^[0-9a-f]{64}$/i;

/** The token is a secret: keep the page out of search results and don't send it on as a referrer. */
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

async function LoginLinkSheet({ params }: { params: PageProps<"/login/[token]">["params"] }) {
	const { token } = await params;
	return (
		<AuthOverlay labelledBy="auth-title">
			<AuthLoginLink token={TOKEN.test(token) ? token : ""} />
		</AuthOverlay>
	);
}

/** /login/<token>: the WhatsApp Participate Now link. The page only renders; the browser trades the token for a
 * session after load, so a link preview fetching this page leaves the token unused. */
export default function LoginLinkPage({ params }: PageProps<"/login/[token]">) {
	return (
		<Suspense>
			<LoginLinkSheet params={params} />
		</Suspense>
	);
}
