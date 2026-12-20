import Image from "next/image";
import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const fizz = asset("/auth/fizz.webp");
const scrim = asset("/auth/scrim-blue.webp");

/** The frosted page behind the auth sheets (Figma MW/Auth Ice, 3466:212754): the sky-blue scrim at 92% with a 4 blur
 * over the page, and fizz bubbles rising through it. `wash` lowers the scrim (the error popups keep more of the page). */
export const AuthBackdrop = ({ wash = "opacity-92", className }: { wash?: string; className?: string }) => (
	<div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden backdrop-blur-[0.4rem]", className)}>
		<Image src={scrim} alt="" fill sizes="39rem" className={cn("object-cover", wash)} />
		<Image src={fizz} alt="" fill sizes="39rem" className="object-cover object-top" />
	</div>
);

type AuthOverlayProps = {
	/** id of the sheet's heading. */
	labelledBy: string;
	className?: string;
	children: ReactNode;
};

/** MW/Auth Ice (Figma 3466:209461): covers the whole mobile column (header and nav too) with the frosted backdrop and
 * centres the login / OTP / sign up sheet on it; the sheet scrolls if it is taller than the screen. */
const AuthOverlay = ({ labelledBy, className, children }: AuthOverlayProps) => {
	return (
		<div
			role="dialog"
			aria-modal
			aria-labelledby={labelledBy}
			className={cn("fixed top-0 left-1/2 z-50 h-dvh w-full -translate-x-1/2 md:max-w-[39rem] lg:max-w-none", className)}
		>
			<AuthBackdrop />
			<div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
				<div className="flex min-h-full items-center justify-center px-[2.35rem] py-[3.2rem]">{children}</div>
			</div>
		</div>
	);
};

export default AuthOverlay;
