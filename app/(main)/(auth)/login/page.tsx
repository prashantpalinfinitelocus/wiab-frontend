import { Suspense } from "react";

import AuthLoginForm from "@/app/components/AuthLoginForm/AuthLoginForm";
import AuthOverlay from "@/app/components/AuthOverlay/AuthOverlay";
import { isValidMobile } from "@/app/lib/auth";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** ?phone= (from OTP's Edit number) prefills the number. */
async function LoginSheet({ searchParams }: { searchParams: SearchParams }) {
	const { phone } = await searchParams;
	const defaultPhone = typeof phone === "string" && isValidMobile(phone) ? phone : undefined;

	return (
		<AuthOverlay labelledBy="auth-title">
			<AuthLoginForm defaultPhone={defaultPhone} />
		</AuthOverlay>
	);
}

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
	return (
		<Suspense>
			<LoginSheet searchParams={searchParams} />
		</Suspense>
	);
}
