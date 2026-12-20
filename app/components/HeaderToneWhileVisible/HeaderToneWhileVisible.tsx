"use client";

import { useEffect, useRef, useState } from "react";

import { HeaderTone, type HeaderTone as Tone } from "@/app/components/Shell/Shell";

/** Sets the header's colour while the section around this marker sits under the floating header (Welcome back's
 * green fold wants the white bar, D1 3468:10291). Place it as the first child of a `relative` section. */
const HeaderToneWhileVisible = ({ tone }: { tone: Tone }) => {
	const ref = useRef<HTMLSpanElement>(null);
	const [under, setUnder] = useState(false);

	useEffect(() => {
		const section = ref.current?.parentElement;
		if (!section) return;
		// A thin band at the header's height (top 0 to ~8rem of the viewport).
		const observer = new IntersectionObserver(([entry]) => setUnder(entry.isIntersecting), { rootMargin: "0px 0px -90% 0px" });
		observer.observe(section);
		return () => observer.disconnect();
	}, []);

	return (
		<>
			<span ref={ref} hidden />
			{under && <HeaderTone tone={tone} />}
		</>
	);
};

export default HeaderToneWhileVisible;
