import type { StaticImageData } from "next/image";

import FrostTitle from "@/app/components/FrostTitle/FrostTitle";
import PlateCard from "@/app/components/PlateCard/PlateCard";
import { cn } from "@/app/lib/utils";
import Heading from "@/app/ui/Heading";
import Text from "@/app/ui/Text";

type LegalDocumentProps = {
	title: { src: StaticImageData; alt: string };
	/** Small line above the text, e.g. "Last updated …". */
	meta: string;
	/** An optional heading over the text. */
	heading?: string;
	/** The legal copy as static, trusted HTML (app/content/legal.ts). */
	html?: string;
	/** Numbered clauses, each static, trusted HTML. */
	clauses?: string[];
};

/** Long-form legal HTML in the document's type: paragraphs, lists, bold, links. */
const prose = cn(
	"relative flex flex-col gap-[0.8rem] font-aktiv text-[1.2rem] leading-[2rem] font-medium text-sprite-ink/80",
	"[&_strong]:font-bold [&_strong]:text-sprite-ink [&_u]:underline-offset-2",
	"[&_a]:break-words [&_a]:text-sprite-green [&_a]:underline [&_a]:underline-offset-2",
	"[&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-[0.4rem] [&_ul]:pl-[1.8rem]",
	"[&_ol]:flex [&_ol]:flex-col [&_ol]:gap-[0.4rem] [&_ol]:pl-[1.8rem] [&_ol_ol]:list-[lower-alpha] [&_ol]:list-decimal",
	"[&_p+p]:mt-[0.2rem] [&_table]:block [&_table]:overflow-x-auto [&_td]:p-[0.4rem] [&_th]:p-[0.4rem] [&_td]:align-top",
);

/** L1 Terms & Conditions (Figma 3567:5480) and L2 Privacy Policy (Figma 3567:5595): the page header, a meta line and
 * the document on a plated white card. */
const LegalDocument = ({ title, meta, heading, html, clauses }: LegalDocumentProps) => (
	<>
		<FrostTitle src={title.src} alt={title.alt} back />
		<Text className="font-aktiv text-[1.4rem] leading-[2rem] font-bold text-sprite-ink/70">{meta}</Text>
		<PlateCard
			Tag="article"
			// The document is far taller than Figma's card: tilted plates would drift off its ends, so they only shift.
			yellow={{ x: "0.6rem", y: "0.6rem", rotate: "0deg" }}
			green={{ x: "-0.6rem", y: "0.4rem", rotate: "0deg" }}
			className="flex flex-col gap-[2rem] px-[1.6rem] py-[2rem] shadow-[0_0.8rem_2rem_rgba(0,82,33,0.12)]">
			{heading && (
				<Heading Tag="h2" className="font-aktiv text-[1.6rem] leading-[2rem] font-bold text-sprite-ink">
					{heading}
				</Heading>
			)}
			{/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- html and clauses are the static legal text in app/content/legal.ts, never user input */}
			{html && <div className={prose} dangerouslySetInnerHTML={{ __html: html }} />}
			{clauses && (
				<ol className={cn(prose, "list-decimal gap-[2rem] pl-[1.8rem] marker:font-bold marker:text-sprite-ink")}>
					{clauses.map((clause, i) => (
						// nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- static legal text
						<li key={i} className="pl-[0.2rem] [&>p]:mt-[0.8rem]" dangerouslySetInnerHTML={{ __html: clause }} />
					))}
				</ol>
			)}
		</PlateCard>
	</>
);

export default LegalDocument;
