"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";

import { cn } from "@/app/lib/utils";
import { asset } from "@/app/lib/assets";

const badge = asset("/auth/avatar-badge.svg");
const placeholder = asset("/auth/avatar-placeholder.svg");
const face1 = asset("/auth/faces/face-1.svg");
const face2 = asset("/auth/faces/face-2.svg");
const face3 = asset("/auth/faces/face-3.svg");
const face4 = asset("/auth/faces/face-4.svg");
const face5 = asset("/auth/faces/face-5.svg");
const face6 = asset("/auth/faces/face-6.svg");
const face7 = asset("/auth/faces/face-7.svg");
const face8 = asset("/auth/faces/face-8.svg");
const face9 = asset("/auth/faces/face-9.svg");
const face10 = asset("/auth/faces/face-10.svg");
const face11 = asset("/auth/faces/face-11.svg");
const face12 = asset("/auth/faces/face-12.svg");

type Face = { id: string; src: StaticImageData };

// Profiles grid (Figma 3466:229582) in reading order. The ids are what sign up saves: unchanged from the first
// design, where the third face of the second row was already "face-8".
const faces: Face[] = [
	{ id: "face-1", src: face1 },
	{ id: "face-2", src: face2 },
	{ id: "face-3", src: face3 },
	{ id: "face-4", src: face4 },
	{ id: "face-5", src: face5 },
	{ id: "face-6", src: face6 },
	{ id: "face-8", src: face8 },
	{ id: "face-7", src: face7 },
	{ id: "face-9", src: face9 },
	{ id: "face-10", src: face10 },
	{ id: "face-11", src: face11 },
	{ id: "face-12", src: face12 },
];

/** One 35 avatar (Men Faces / Women Faces); some exports carry a stroke or shadow past the 35 box. */
const AvatarFace = ({ face, className }: { face: Face; className?: string }) => (
	<span className={cn("relative flex size-[3.5rem] items-center justify-center", className)}>
		<Image src={face.src} alt="" className="max-w-none" style={{ width: `${face.src.width / 10}rem`, height: "auto" }} />
	</span>
);

type AuthAvatarPickerProps = {
	/** Form field name for the chosen avatar id ("" until one is picked). */
	name: string;
	className?: string;
};

/** Sign up avatar (Figma 3466:226188) and its picker (Avatar picker, 3466:226246): tap the 53 mint avatar with its
 * yellow pencil to open the frosted 4 × 3 Profiles grid 5 below it; picking a face shows it in place of the
 * placeholder. */
const AuthAvatarPicker = ({ name, className }: AuthAvatarPickerProps) => {
	const [open, setOpen] = useState(false);
	const [selected, setSelected] = useState<Face>();

	return (
		<div className={cn("relative size-[5.3rem]", className)}>
			<input type="hidden" name={name} value={selected?.id ?? ""} />
			<button
				type="button"
				aria-label="Choose your avatar"
				aria-expanded={open}
				aria-controls="avatar-picker"
				onClick={() => setOpen((isOpen) => !isOpen)}
				className="relative block size-full"
			>
				{selected ? (
					<>
						<AvatarFace face={selected} className="origin-top-left scale-[1.5143]" />
						<Image src={badge} alt="" className="absolute top-[4.1rem] left-[3.6rem] size-[1.2rem]" />
					</>
				) : (
					// The export keeps 4 of shadow round the 53 disc.
					<Image src={placeholder} alt="" className="m-[-0.4rem] size-[6.1rem] max-w-none" />
				)}
			</button>

			{open && (
				<>
					{/* Tap outside to close. */}
					<button
						type="button"
						aria-label="Close avatar picker"
						onClick={() => setOpen(false)}
						className="fixed inset-0 z-10 cursor-default"
					/>
					<div
						id="avatar-picker"
						role="listbox"
						aria-label="Avatars"
						className="absolute top-[calc(100%+0.5rem)] left-1/2 z-20 grid w-[19.4rem] -translate-x-1/2 grid-cols-4 content-start gap-[1rem] rounded-[1rem] border-[0.15rem] border-white bg-auth-picker/92 p-[1.05rem] shadow-[0_1.2rem_2.4rem_rgba(2,41,15,0.3),inset_0_0.1rem_0_white] backdrop-blur-[2.4rem]"
					>
						{faces.map((face, index) => (
							<button
								key={face.id}
								type="button"
								role="option"
								aria-selected={selected?.id === face.id}
								aria-label={`Avatar ${index + 1}`}
								onClick={() => {
									setSelected(face);
									setOpen(false);
								}}
								className="size-[3.5rem] rounded-full aria-selected:ring-[0.15rem] aria-selected:ring-auth-green"
							>
								<AvatarFace face={face} />
							</button>
						))}
					</div>
				</>
			)}
		</div>
	);
};

export default AuthAvatarPicker;
