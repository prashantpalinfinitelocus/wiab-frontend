import type { StaticImageData } from "next/image";

import manifest from "./strapi-assets.json";

/**
 * The site's images, audio and video are served by Strapi (its media library), not from public/.
 * strapi-assets.json maps each file's public/ path to its Strapi URL; scripts/sync-assets-to-strapi.mjs uploads new or
 * changed files and rewrites it. To add an asset: put it in public/, run the script, then use asset("/dir/file.webp").
 *
 * Strapi's URLs are same-origin (/uploads/..., which the load balancer sends to Strapi). Locally, set
 * NEXT_PUBLIC_ASSET_ORIGIN=https://www.spritewiab-dev.coke2home.com so they load from dev. A path the map does not know
 * falls back to the copy in public/, as do files the map still points at public/ (SVGs, until the WAF allows them).
 */
type Entry = { url: string; width?: number; height?: number };

const MAP: Record<string, Entry> = manifest;
const ORIGIN = (process.env.NEXT_PUBLIC_ASSET_ORIGIN ?? "").replace(/\/+$/, "");

/** The URL of a public/ file, e.g. assetUrl("/game/audio/bed.mp3"). */
export function assetUrl(path: string): string {
	const entry = MAP[path];
	if (!entry) return path;
	return /^https?:\/\//.test(entry.url) ? entry.url : ORIGIN + entry.url;
}

/** An image for next/image, with its size, in place of `import img from "@/public/..."`. */
export function asset(path: string): StaticImageData {
	const entry = MAP[path];
	return { src: assetUrl(path), width: entry?.width ?? 0, height: entry?.height ?? 0 };
}
