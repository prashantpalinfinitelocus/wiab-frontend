import type { ReactNode } from "react";

import { cn } from "@/app/lib/utils";

type TextTag = "p" | "span" | "div";

type TextProps = {
	Tag?: TextTag;
	className?: string;
	children?: ReactNode;
	/** e.g. to describe a dialog via aria-describedby. */
	id?: string;
	/** For decorative text (e.g. a badge's "!"). */
	"aria-hidden"?: boolean;
};

// Base style (14px with 1rem = 10px); set from the Figma type styles.
const baseClassName = "font-sans font-normal text-[1.4rem] leading-none";

const Text = ({
	Tag = "p",
	className,
	children,
	id,
	"aria-hidden": ariaHidden,
}: TextProps) => {
	return (
		<Tag id={id} aria-hidden={ariaHidden} className={cn(baseClassName, className)}>
			{children}
		</Tag>
	);
};

export default Text;
