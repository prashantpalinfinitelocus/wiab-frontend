#!/usr/bin/env node
// Uploads every file under public/ to the Strapi media library and writes app/lib/strapi-assets.json, the map the site uses to
// load each asset from Strapi (app/lib/assets.ts).
//
//   STRAPI_URL=https://www.spritewiab-dev.coke2home.com/strapi \
//   STRAPI_EMAIL=... STRAPI_PASSWORD=... node scripts/sync-assets-to-strapi.mjs
//
// Each file keeps its public/ path in the media library: folders mirror the directories, and the caption holds the full path
// (e.g. /home3/can-blank.webp), which is how a rerun finds it again. A rerun uploads only new or changed files (changed = a
// different size), replacing the existing entry so editors' references stay intact. Safe to run as often as needed.
//
// ASSET_SKIP_EXT=svg (comma-separated) leaves those files out of Strapi for now: they stay in the map with their public/ path,
// so the site keeps serving them from the frontend.
//
// ASSET_SVG_AS_PNG=3 uploads each SVG as a PNG drawn at 3x its size instead (Cloud Armor's XSS rule blocks SVG uploads to
// /strapi/upload until the Cloud team adds an exception). The map keeps the SVG's path as the key and its own width and
// height, so layouts and icon masks are unchanged; only the file served is a PNG. Unset it and rerun to switch back.
import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const sizeOf = require("next/dist/compiled/image-size").imageSize ?? require("next/dist/compiled/image-size");
const SVG_AS_PNG = Number(process.env.ASSET_SVG_AS_PNG ?? 0);
// The longest side of a PNG drawn from an SVG; keeps large illustrations a sensible size.
const PNG_MAX_SIDE = 3000;

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "app/lib/strapi-assets.json");
const SKIP = new Set([".gitkeep", ".DS_Store"]);
const SKIP_EXT = new Set((process.env.ASSET_SKIP_EXT ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean));
const IMAGE = /\.(svg|png|webp|jpe?g|gif|avif)$/i;
const MIME = {
	svg: "image/svg+xml", png: "image/png", webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
	avif: "image/avif", mp4: "video/mp4", mp3: "audio/mpeg", m4a: "audio/mp4",
};

const base = (process.env.STRAPI_URL ?? "").replace(/\/+$/, "");
if (!base || !process.env.STRAPI_EMAIL || !process.env.STRAPI_PASSWORD) {
	console.error("Set STRAPI_URL, STRAPI_EMAIL and STRAPI_PASSWORD.");
	process.exit(1);
}

async function api(method, route, { token, json, form } = {}) {
	const headers = token ? { authorization: `Bearer ${token}` } : {};
	let body;
	if (json) {
		headers["content-type"] = "application/json";
		body = JSON.stringify(json);
	} else if (form) body = form;
	for (let attempt = 1; ; attempt++) {
		const res = await fetch(base + route, { method, headers, body });
		if (res.ok) return res.status === 204 ? null : res.json();
		const text = await res.text();
		if (attempt < 4 && (res.status === 429 || res.status >= 500)) {
			await new Promise((r) => setTimeout(r, 1500 * attempt));
			continue;
		}
		throw new Error(`${method} ${route}: ${res.status} ${text.slice(0, 300)}`);
	}
}

async function walk(dir) {
	const out = [];
	for (const entry of await readdir(dir, { withFileTypes: true })) {
		if (SKIP.has(entry.name)) continue;
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...(await walk(full)));
		else out.push(full);
	}
	return out;
}

async function listAll(token) {
	const files = [];
	for (let page = 1; ; page++) {
		const res = await api("GET", `/upload/files?page=${page}&pageSize=100`, { token });
		files.push(...res.results);
		if (page >= res.pagination.pageCount) return files;
	}
}

// Folder ids by path ("/home3"), created on demand.
async function folderResolver(token) {
	const ids = new Map([["", null]]);
	const existing = await api("GET", "/upload/folders?pagination[pageSize]=-1&populate[parent]=true", { token });
	const byId = new Map(existing.data.map((f) => [f.id, f]));
	const pathOf = (f) => (f.parent ? `${pathOf(byId.get(f.parent.id) ?? f.parent)}/${f.name}` : `/${f.name}`);
	for (const f of existing.data) ids.set(pathOf(f), f.id);
	return async function ensure(dir) {
		if (ids.has(dir)) return ids.get(dir);
		const parent = await ensure(path.posix.dirname(dir) === "/" ? "" : path.posix.dirname(dir));
		const created = await api("POST", "/upload/folders", { token, json: { name: path.posix.basename(dir), parent } });
		ids.set(dir, created.data.id);
		return created.data.id;
	};
}

function dimensions(buf, file) {
	if (!IMAGE.test(file)) return {};
	try {
		const { width, height } = sizeOf(buf);
		return width && height ? { width, height } : {};
	} catch {
		return {};
	}
}

// What is uploaded for a file: itself, or with ASSET_SVG_AS_PNG an SVG drawn as a PNG (same caption, .png name).
async function uploadForm(buf, rel, dims) {
	const ext = rel.split(".").pop().toLowerCase();
	if (ext !== "svg" || !SVG_AS_PNG || !dims.width) return { body: buf, name: path.posix.basename(rel), ext };
	const scale = Math.min(SVG_AS_PNG, PNG_MAX_SIDE / Math.max(dims.width, dims.height));
	const sharp = require("sharp");
	const body = await sharp(buf, { density: 72 * scale })
		.resize(Math.round(dims.width * scale), Math.round(dims.height * scale))
		.png({ compressionLevel: 9 })
		.toBuffer();
	return { body, name: path.posix.basename(rel, ".svg") + ".png", ext: "png" };
}

const { data: login } = await api("POST", "/admin/login", {
	json: { email: process.env.STRAPI_EMAIL, password: process.env.STRAPI_PASSWORD },
});
const token = login.token;
const ensureFolder = await folderResolver(token);
const byCaption = new Map((await listAll(token)).filter((f) => f.caption?.startsWith("/")).map((f) => [f.caption, f]));

const manifest = {};
let uploaded = 0;
let kept = 0;
let skipped = 0;
for (const full of (await walk(PUBLIC_DIR)).sort()) {
	const rel = "/" + path.relative(PUBLIC_DIR, full).split(path.sep).join("/");
	const buf = await readFile(full);
	const dims = dimensions(buf, rel);
	if (SKIP_EXT.has(rel.split(".").pop().toLowerCase()) && !byCaption.has(rel)) {
		manifest[rel] = { url: rel, ...dims };
		skipped++;
		continue;
	}
	const existing = byCaption.get(rel);
	let file = existing;
	const { body, name, ext } = await uploadForm(buf, rel, dims);
	// Strapi stores size in KB with two decimals.
	if (!existing || Math.abs(existing.size - body.length / 1000) > 0.01 || existing.ext !== `.${ext}`) {
		const form = new FormData();
		form.append("files", new Blob([body], { type: MIME[ext] ?? "application/octet-stream" }), name);
		const info = { name, caption: rel, alternativeText: "" };
		if (!existing) info.folder = await ensureFolder(path.posix.dirname(rel) === "/" ? "" : path.posix.dirname(rel));
		form.append("fileInfo", JSON.stringify(info));
		const res = await api("POST", existing ? `/upload?id=${existing.id}` : "/upload", { token, form });
		file = Array.isArray(res) ? res[0] : res;
		uploaded++;
		process.stdout.write(`↑ ${rel}\n`);
	} else kept++;
	manifest[rel] = { url: file.url, ...dims };
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, JSON.stringify(sorted, null, "\t") + "\n");
const total = (await stat(MANIFEST)).size;
console.log(`Done: ${uploaded} uploaded, ${kept} unchanged, ${skipped} left in public/, ${Object.keys(sorted).length} in ${path.relative(ROOT, MANIFEST)} (${total} bytes).`);
