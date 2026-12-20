import type { Metadata } from "next";
import { Suspense } from "react";

import type { DetailsField } from "@/app/components/ProfileDetailsForm/ProfileDetailsForm";
import type { PreferenceQuestion } from "@/app/components/ProfilePreferences/ProfilePreferences";
import ProfileSection, { type ProfilePanel } from "@/app/components/ProfileSection/ProfileSection";
import type { User } from "@/app/lib/api-types";
import { getMe, getReferrals, getWins } from "@/app/lib/server/queries";
import { asset } from "@/app/lib/assets";

const vibe1 = asset("/profile2/vibe-1.png");
const vibe2 = asset("/profile2/vibe-2.png");
const vibe3 = asset("/profile2/vibe-3.png");

export const metadata: Metadata = { title: "My profile | Sprite" };

/** Personal details (Figma 3805:28673, placeholders 3830:18919), all kept on the profile. */
const fieldsFor = (me: User | null): DetailsField[] => [
	{ name: "name", label: "Name", defaultValue: me?.name, placeholder: "Enter your name*", autoComplete: "name", required: true, rule: "name", maxLength: 50 },
	{ name: "phone", label: "Phone number", defaultValue: me?.mobile ? me.mobile.slice(-10).replace(/(\d{5})(\d{5})/, "$1 $2") : "", locked: true },
	{ name: "email", label: "Email", defaultValue: me?.email, placeholder: "Enter your email", type: "email", inputMode: "email", autoComplete: "email", rule: "email" },
	{ name: "address1", label: "Address line 1", defaultValue: me?.address1, placeholder: "Enter your address line 1", autoComplete: "address-line1", rule: "address" },
	{ name: "address2", label: "Address line 2", defaultValue: me?.address2, placeholder: "Enter your address line 2", autoComplete: "address-line2", rule: "address" },
	{ name: "landmark", label: "Landmark", defaultValue: me?.landmark, placeholder: "Landmark (Optional)", rule: "address" },
	{ name: "pincode", label: "Pincode", defaultValue: me?.pincode, placeholder: "Pincode", inputMode: "numeric", autoComplete: "postal-code", rule: "pincode", maxLength: 6 },
	{ name: "city", label: "City", defaultValue: me?.city, placeholder: "City", autoComplete: "address-level2", row: "city-state" },
	{ name: "state", label: "State", defaultValue: me?.state, placeholder: "State", autoComplete: "address-level1", row: "city-state" },
];

// Your vibe (Figma 3805:30339, 3805:31142, 3805:31945). IDs match the API (wiab-be domain.PreferenceQuestions).
const questions: PreferenceQuestion[] = [
	{ id: "first_pick", question: "Next time you grab a cold drink, is Sprite® your first pick?", photo: vibe1 },
	{ id: "weekly", question: "Do you have a Sprite® at least once a week?", photo: vibe2 },
	{ id: "lemon_lime", question: "Do you love the lemon-lime kick of Sprite®?", photo: vibe3 },
];

const signedOut = { handle: "Log in", summary: "Log in to save your profile" };

const panels: ProfilePanel[] = ["details", "invite", "vibe"];

export default function ProfilePage({ searchParams }: PageProps<"/my-wins/profile">) {
	return (
		<Suspense fallback={<ProfileSection user={signedOut} fields={fieldsFor(null)} questions={questions} />}>
			<Profile searchParams={searchParams} />
		</Suspense>
	);
}

/** `?open=invite` (My wins' Invite a friend task) opens that accordion. The API has no player rank, so the card shows
 * points only. */
async function Profile({ searchParams }: Pick<PageProps<"/my-wins/profile">, "searchParams">) {
	const [me, wins, referrals, query] = await Promise.all([getMe(), getWins(), getReferrals(), searchParams]);
	const open = panels.find((p) => p === query.open) ?? null;
	const user = me
		? { handle: me.name || "My profile", summary: `${wins?.points ?? 0} Chill Points` }
		: { ...signedOut, href: `/login?next=${encodeURIComponent(open ? `/my-wins/profile?open=${open}` : "/my-wins/profile")}` };
	return (
		<ProfileSection
			key={me?.id ?? "out"}
			user={user}
			fields={fieldsFor(me)}
			detailsEmpty={!me?.name}
			questions={questions}
			preferences={me?.preferences}
			referrals={me ? referrals : null}
			initialOpen={open}
		/>
	);
}
