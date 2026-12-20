import type { Metadata } from "next";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import LegalDocument from "@/app/components/LegalDocument/LegalDocument";
import { termsOfUse } from "@/app/content/legal";
import { asset } from "@/app/lib/assets";

const heading = asset("/chrome/t-terms.png");

export const metadata: Metadata = { title: "Terms and conditions" };

/** Menu / Terms and conditions (Figma L1 3567:5480): the Coca-Cola Terms of Use, as on Sprite Joke in a Bottle. */
export default function TermsPage() {
	return (
		<FrostPage>
			<LegalDocument title={{ src: heading, alt: "Terms & Conditions" }} meta="Terms of Use" clauses={termsOfUse} />
		</FrostPage>
	);
}
