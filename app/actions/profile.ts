"use server";

import { backend, run } from "@/app/lib/server/api";
import type { User } from "@/app/lib/api-types";

export async function updateProfileAction(input: {
	name: string;
	email: string;
	avatar?: string;
	city?: string;
	address1?: string;
	address2?: string;
	landmark?: string;
	pincode?: string;
	state?: string;
	date_of_birth?: string;
	gender?: string;
}) {
	return run(() => backend<User>("/me/profile", { method: "PUT", auth: true, refresh: true, body: input }));
}

export async function savePreferencesAction(answers: Record<string, string>) {
	return run(() => backend<User>("/me/preferences", { method: "PUT", auth: true, refresh: true, body: { answers } }));
}
