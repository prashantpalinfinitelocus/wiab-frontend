import { redirect } from "next/navigation";
import { Suspense } from "react";

import AuthOtpForm from "@/app/components/AuthOtpForm/AuthOtpForm";
import AuthOverlay from "@/app/components/AuthOverlay/AuthOverlay";
import { isValidMobile } from "@/app/lib/auth";
import { safeNext } from "@/app/lib/nextPath";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Needs the number from login (?phone=); without one, back to login. ?next= rides along for Edit number. */
async function OtpSheet({ searchParams }: { searchParams: SearchParams }) {
	const { phone, next } = await searchParams;
	if (typeof phone !== "string" || !isValidMobile(phone)) redirect("/login");

	return (
		<AuthOverlay labelledBy="auth-title">
			<AuthOtpForm phone={phone} next={safeNext(typeof next === "string" ? next : undefined)} />
		</AuthOverlay>
	);
}

export default function OtpPage({ searchParams }: { searchParams: SearchParams }) {
	return (
		<Suspense>
			<OtpSheet searchParams={searchParams} />
		</Suspense>
	);
}
