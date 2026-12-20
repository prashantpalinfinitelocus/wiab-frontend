import type { Metadata } from "next";

import FaqSection, { type Faq } from "@/app/components/FaqSection/FaqSection";
import FrostPage from "@/app/components/FrostPage/FrostPage";

export const metadata: Metadata = { title: "FAQs" };

// Figma H2 (3567:5171) questions, in its order. Figma only has the first answer; "Who can take part" and the codes
// limit use the Figma T&C copy (L1), the points answer is the existing copy. TODO: approved answers for the rest.
const placeholder = "Placeholder copy. Final text to come from the Coca-Cola India legal team.";

const faqs: Faq[] = [
	{
		id: "code-not-accepted",
		question: "Why is my code not accepted?",
		answer:
			"Please check that the code is entered exactly as printed on the pack. A code that has already been used, has expired or is not part of this promotion cannot be accepted.",
	},
	{
		id: "who-can-take-part",
		question: "Who can take part?",
		answer:
			"Residents of India aged 18 and above with a valid Indian mobile number. Employees of the organiser and their families cannot take part.",
	},
	{
		id: "earn-points",
		question: "How do I earn Chill Points?",
		answer:
			"+5 every week for each Sprite® experience you join. Earn up to 10 points by playing for 10 days. Each game's top 1,000 earn up to +10 when the quarter ends.",
	},
	{
		id: "codes-per-day",
		question: "How many codes can I enter in a day?",
		answer: "Each unique code works once. Up to 5 codes a day per mobile number.",
	},
	{ id: "lolla-drops", question: "When are the Lolla drops?", answer: placeholder },
	{ id: "claim-reward", question: "How do I claim a reward?", answer: placeholder },
];

/** H2 FAQs (Figma 3567:5171). */
export default function FaqsPage() {
	return (
		<FrostPage>
			<FaqSection faqs={faqs} />
		</FrostPage>
	);
}
