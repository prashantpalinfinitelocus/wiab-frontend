import type { ReactNode, Ref } from "react";

import { cn } from "@/app/lib/utils";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

type HeadingProps = {
	Tag?: HeadingTag;
	className?: string;
	children?: ReactNode;
	/** e.g. to label a dialog or section via aria-labelledby. */
	id?: string;
	/** With tabIndex={-1}, to move focus to the heading. */
	ref?: Ref<HTMLHeadingElement>;
	tabIndex?: number;
};

// Base style; set from the Figma type styles once the design is in.
const baseClassName = "font-bold text-[1.6rem] leading-[2.1rem]";

const Heading = ({ Tag = "h2", className, children, id, ref, tabIndex }: HeadingProps) => {
	return (
		<Tag ref={ref} id={id} tabIndex={tabIndex} className={cn(baseClassName, className)}>
			{children}
		</Tag>
	);
};

export default Heading;
