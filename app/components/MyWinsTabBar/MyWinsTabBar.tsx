"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

const tabs = [
	{ href: "/my-wins", label: "My wins" },
	{ href: "/my-wins/profile", label: "Profile" },
];

/** V1/Toggle (Figma PA0 3805:28363): My wins / Profile, a dark glass pill on the green band. */
const MyWinsTabBar = ({ className }: { className?: string }) => {
	const pathname = usePathname();

	return (
		<nav
			aria-label="My wins"
			className={cn("flex h-[4.4rem] w-[24.8rem] rounded-[2.8rem] bg-black/30 p-[0.4rem] backdrop-blur-[1.2rem]", className)}
		>
			{tabs.map((tab) => {
				const active = pathname === tab.href;
				return (
					<Link
						key={tab.href}
						href={tab.href}
						aria-current={active ? "page" : undefined}
						className={cn(
							"flex h-[3.6rem] flex-1 items-center justify-center rounded-[2rem] transition-colors",
							active ? "bg-white/92 text-sprite-ink shadow-[0_0.2rem_0.6rem_rgba(31,77,153,0.25)]" : "text-white",
						)}
					>
						<Text Tag="span" className="font-aktiv text-[1.2rem] leading-[1.6rem] font-bold tracking-[-0.04em] uppercase">
							{tab.label}
						</Text>
					</Link>
				);
			})}
		</nav>
	);
};

export default MyWinsTabBar;
