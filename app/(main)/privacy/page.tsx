import type { Metadata } from "next";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import LegalDocument from "@/app/components/LegalDocument/LegalDocument";
import { privacyPolicy } from "@/app/content/legal";
import { asset } from "@/app/lib/assets";

const heading = asset("/chrome/t-privacy.png");

export const metadata: Metadata = { title: "Privacy policy" };

/** Menu / Privacy policy (Figma L2 3567:5595): the Coca-Cola Consumer Privacy Policy, as on Sprite Joke in a Bottle. */
export default function PrivacyPage() {
	return (
		<FrostPage>
			<LegalDocument
				title={{ src: heading, alt: "Privacy Policy" }}
				meta="Effective date: 12.12.2024"
				heading="Welcome to the Coca-Cola Consumer Privacy Policy"
				html={privacyPolicy}
			/>
		</FrostPage>
	);
}
