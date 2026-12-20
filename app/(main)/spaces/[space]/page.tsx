import type { Metadata } from "next";
import { notFound } from "next/navigation";

import SpaceBeats from "@/app/components/SpaceBeats/SpaceBeats";
import SpacePage from "@/app/components/SpacePage/SpacePage";
import { freshBeats, spaces } from "@/app/lib/spaces";

export function generateStaticParams() {
	return [freshBeats.id, ...Object.keys(spaces)].map((space) => ({ space }));
}

const find = (id: string) => (id in spaces ? spaces[id as keyof typeof spaces] : undefined);

export async function generateMetadata({ params }: PageProps<"/spaces/[space]">): Promise<Metadata> {
	const { space: id } = await params;
	const name = id === freshBeats.id ? freshBeats.name : find(id)?.name;
	return { title: name ? `${name} | Sprite` : "Sprite" };
}

export default async function Space({ params }: PageProps<"/spaces/[space]">) {
	const { space: id } = await params;
	// Fresh Beats has its own layout (Figma 3669:300870); the other spaces still use the first one.
	if (id === freshBeats.id) return <SpaceBeats space={freshBeats} />;
	const space = find(id);
	if (!space) notFound();
	return <SpacePage space={space} />;
}
