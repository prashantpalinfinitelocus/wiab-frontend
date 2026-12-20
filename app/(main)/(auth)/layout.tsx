import type { ReactNode } from "react";

import HomePage from "@/app/(main)/HomePage";

/** Login, OTP and sign up (Figma 02 Login and sign up): each is a sheet over
 * the home screen (MW/Home/Backdrop), inside the usual header / nav shell. The
 * layout keeps the home mounted while the user moves through the steps. */
export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<HomePage reveal={false} />
			{children}
		</>
	);
}
