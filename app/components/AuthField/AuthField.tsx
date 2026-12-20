import type { ChangeEventHandler } from "react";

import { cn } from "@/app/lib/utils";
import Text from "@/app/ui/Text";

type AuthFieldProps = {
	name: string;
	/** Shown as the placeholder (the Figma fields have no label). */
	placeholder: string;
	type?: "text" | "email" | "tel";
	inputMode?: "text" | "email" | "tel" | "numeric";
	autoComplete?: string;
	maxLength?: number;
	value?: string;
	defaultValue?: string;
	onChange?: ChangeEventHandler<HTMLInputElement>;
	/** Read-only, in the softer ink (sign up's mobile number). */
	locked?: boolean;
	/** Must be filled: screen readers announce it (the visible "*" is in the placeholder). */
	required?: boolean;
	error?: string;
	className?: string;
};

/** Input Field / Mobile Field (Figma 3466:212777): white 48-tall field, radius 10, a white 1.5 rim and a soft inner
 * shadow; its error state (3466:233785) swaps the rim for a 1 red outline with the message 8 below. */
const AuthField = ({
	name,
	placeholder,
	type = "text",
	inputMode,
	autoComplete,
	maxLength,
	value,
	defaultValue,
	onChange,
	locked = false,
	required = false,
	error,
	className,
}: AuthFieldProps) => {
	const errorId = error ? `${name}-error` : undefined;

	return (
		<div className={cn("flex w-full flex-col gap-[0.8rem]", className)}>
			<input
				name={name}
				type={type}
				inputMode={inputMode}
				autoComplete={autoComplete}
				maxLength={maxLength}
				placeholder={placeholder}
				aria-label={placeholder.replace(/\*$/, "")}
				aria-required={required || undefined}
				aria-invalid={error ? true : undefined}
				aria-describedby={errorId}
				value={value}
				defaultValue={defaultValue}
				onChange={onChange}
				readOnly={locked}
				className={cn(
					"h-[4.8rem] w-full rounded-[1rem] border-[0.15rem] border-white bg-white px-[1.6rem] font-aktiv text-[1.2rem] leading-[1.6rem] text-auth-ink shadow-[inset_0_0.2rem_0.4rem_rgba(11,94,46,0.16),0_0.1rem_0_rgba(255,255,255,0.6)] outline-none placeholder:text-auth-ink/70 focus:border-auth-green",
					locked && "text-auth-ink/70 focus:border-white",
					error && "border-[0.1rem] border-auth-red px-[1.65rem] focus:border-auth-red",
				)}
			/>
			{error && (
				<Text id={errorId} className="font-aktiv text-[1.2rem] leading-[1.6rem] font-medium text-auth-error">
					{error}
				</Text>
			)}
		</div>
	);
};

export default AuthField;
