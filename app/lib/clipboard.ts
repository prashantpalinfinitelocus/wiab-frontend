/**
 * Copies text to the clipboard; true when it worked. The Clipboard API exists only on secure origins (https or
 * localhost), so on plain http it falls back to selecting a hidden textarea and the legacy copy command.
 */
export async function copyText(text: string): Promise<boolean> {
	if (window.isSecureContext && navigator.clipboard) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Denied or unavailable: try the fallback.
		}
	}
	const area = document.createElement("textarea");
	area.value = text;
	area.setAttribute("readonly", "");
	// Off screen, at a size iOS will still select, and 16px so iOS doesn't zoom.
	area.style.cssText = "position:fixed;top:0;left:-9999px;width:1px;height:1px;font-size:16px;opacity:0";
	document.body.appendChild(area);
	area.select();
	area.setSelectionRange(0, text.length);
	let ok = false;
	try {
		ok = document.execCommand("copy");
	} catch {
		ok = false;
	}
	area.remove();
	return ok;
}
