"use server";

export type PinPlace = { city: string; state: string };

const pinCache = new Map<string, PinPlace | null>();
const PIN = /^[1-9]\d{5}$/;

/** City and state for an Indian pin code, from India Post's public pin code API; null when unknown or unreachable,
 * so the player types them in. */
export async function lookupPincodeAction(pin: string): Promise<PinPlace | null> {
	const code = String(pin).trim();
	if (!PIN.test(code)) return null;
	if (pinCache.has(code)) return pinCache.get(code) ?? null;
	try {
		const res = await fetch(`https://api.postalpincode.in/pincode/${code}`, { signal: AbortSignal.timeout(4500), next: { revalidate: 31_536_000 } });
		const body = (await res.json()) as { Status?: string; PostOffice?: { District?: string; State?: string }[] | null }[];
		const office = body?.[0]?.Status === "Success" ? body[0].PostOffice?.[0] : undefined;
		const place = office?.District && office.State ? { city: office.District, state: office.State } : null;
		if (pinCache.size > 5000) pinCache.clear();
		pinCache.set(code, place);
		return place;
	} catch {
		return null;
	}
}
