import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

type AuthButtonProps = {
	/** A link styled as the button (Too many attempts' Back to home); otherwise a submit button. */
	href?: string;
	disabled?: boolean;
	className?: string;
	children: ReactNode;
};

export const authButtonClassName =
	"flex h-[4.8rem] w-full items-center justify-center overflow-clip rounded-[2.8rem] bg-auth-green px-[2.4rem] disabled:cursor-default";

/** Button Click (Figma 3466:212779): the green 48-tall pill of the auth sheets, Aktiv 900 16/20 caps. Figma has no
 * disabled look, so a disabled button looks the same. */
const AuthButton = ({ href, disabled, className, children }: AuthButtonProps) => {
	const label = (
		<Text Tag="span" className="font-aktiv text-[1.6rem] leading-[2rem] font-black whitespace-nowrap text-white uppercase">
			{children}
		</Text>
	);
	return href ? (
		<Link href={href} className={cn(authButtonClassName, className)}>
			{label}
		</Link>
	) : (
		<button type="submit" disabled={disabled} className={cn(authButtonClassName, className)}>
			{label}
		</button>
	);
};

export default AuthButton;
