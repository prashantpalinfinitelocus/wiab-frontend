import type { Metadata } from "next";

import FrostPage from "@/app/components/FrostPage/FrostPage";
import HowToSection, { type HowToStep } from "@/app/components/HowToSection/HowToSection";

export const metadata: Metadata = { title: "How it works" };

// Figma H1 copy; step 2 says "Confirm on WhatsApp" there, but sign-in is a mobile number and OTP.
const steps: HowToStep[] = [
	{ title: "Scan the label", body: "Scan the QR code on your Sprite® bottle label." },
	{ title: "Log in with your mobile", body: "Enter your mobile number and the OTP we send you, and you are in." },
	{ title: "Fill your bottle", body: "Every Chill Point fills it up. Hit 100 and it pops open with bonus points." },
	{ title: "Win rewards", body: "Your Chill Points enter you into drops like Lolla tickets, Spotify Premium and more." },
];

/** H1 How it works (Figma 3567:5046). */
export default function HowToPage() {
	return (
		<FrostPage>
			<HowToSection intro="Four steps from a fresh Sprite® to a shot at Lollapalooza India." steps={steps} />
		</FrostPage>
	);
}
