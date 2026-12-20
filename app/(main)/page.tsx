import HomePage from "@/app/(main)/HomePage";
import InviteCapture from "@/app/components/InviteCapture/InviteCapture";

/** `/?invite=CODE` (a friend's referral SMS) keeps the code for sign up. */
export default function Home() {
	return (
		<>
			<InviteCapture />
			<HomePage />
		</>
	);
}
