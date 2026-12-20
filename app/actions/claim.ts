"use server";

import { backend, run } from "@/app/lib/server/api";
import type { Award, ClaimRequest } from "@/app/lib/api-types";

const ID = /^[\w-]{1,64}$/;
/** Base64 of a photo the client has already shrunk; the API re-checks the bytes and the 5 MB cap. */
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const MAX_PHOTO_BASE64 = 7_000_000;

/** Claims a prize: delivery details plus both sides of a government ID (Figma 05 Claim your reward). */
export async function claimAwardAction(id: string, form: ClaimRequest) {
	return run(async () => {
		if (!ID.test(id)) throw new Error("bad award id");
		for (const photo of [form.id_front, form.id_back]) {
			if (typeof photo !== "string" || photo.length > MAX_PHOTO_BASE64 || !BASE64.test(photo)) throw new Error("bad ID photo");
		}
		const text = (v: unknown, max: number) => String(v ?? "").slice(0, max);
		return backend<Award>(`/me/awards/${id}/claim`, {
			method: "POST",
			auth: true,
			refresh: true,
			body: {
				name: text(form.name, 60),
				email: text(form.email, 254),
				address1: text(form.address1, 120),
				address2: text(form.address2, 120),
				landmark: text(form.landmark, 120),
				pincode: text(form.pincode, 6),
				city: text(form.city, 120),
				state: text(form.state, 120),
				consent: form.consent === true,
				id_front: form.id_front,
				id_back: form.id_back,
			},
		});
	});
}
