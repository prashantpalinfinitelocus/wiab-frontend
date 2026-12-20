import { redirect } from "next/navigation";
import { Suspense } from "react";

import AuthOverlay from "@/app/components/AuthOverlay/AuthOverlay";
import AuthSignUpForm from "@/app/components/AuthSignUpForm/AuthSignUpForm";
import { isValidMobile } from "@/app/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Needs the verified number from the OTP step (?phone=); without one, back to login.
 * TODO: take the number from the session once the auth API exists. */
async function SignUpSheet({ searchParams }: { searchParams: SearchParams }) {
	const { phone } = await searchParams;
	if (typeof phone !== "string" || !isValidMobile(phone)) redirect("/login");

	return (
		<AuthOverlay labelledBy="auth-title">
			<AuthSignUpForm phone={phone} />
		</AuthOverlay>
	);
}

export default function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
	return (
		<Suspense>
			<SignUpSheet searchParams={searchParams} />
		</Suspense>
	);
}
