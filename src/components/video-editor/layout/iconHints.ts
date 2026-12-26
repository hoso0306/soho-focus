const TARGETS = 'button, [role="button"], [role="tab"], [role="radio"], [role="switch"]';
const DELAY_MS = 300;
const GAP = 8;

/** The name to show for a control that has no readable text of its own. */
export function iconHintLabel(control: Element): string {
	if ((control.textContent ?? "").trim()) return "";
	return (
		control.getAttribute("title") ??
		control.getAttribute("data-hint-title") ??
		control.getAttribute("aria-label") ??
		""
	).trim();
}

/** Shows a quick name tag over icon-only controls. Returns the function that removes it. */
export function installIconHints(doc: Document): () => void {
	const view = doc.defaultView;
	if (!view) return () => undefined;
	const tag = doc.createElement("div");
	tag.setAttribute("data-icon-hint", "");
	tag.setAttribute("aria-hidden", "true");
	tag.style.cssText =
		"position:fixed;z-index:2147483647;pointer-events:none;display:none;max-width:280px;" +
		"padding:5px 9px;border-radius:7px;background:#111827;color:#fff;" +
		"border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 18px rgba(0,0,0,.35);" +
		"font-size:12px;line-height:1.35;white-space:nowrap";
	doc.body.appendChild(tag);

	let current: Element | null = null;
	let timer = 0;

	function hide() {
		view?.clearTimeout(timer);
		tag.style.display = "none";
		// Give the native title back once our tag is gone.
		const title = current?.getAttribute("data-hint-title");
		if (current && title != null) {
			current.setAttribute("title", title);
			current.removeAttribute("data-hint-title");
		}
		current = null;
	}

	function show(control: Element, label: string) {
		if (!control.isConnected) return;
		// A control with its own tooltip already explains itself.
		if (doc.querySelector('[role="tooltip"]')) return;
		tag.textContent = label;
		tag.style.display = "block";
		const box = control.getBoundingClientRect();
		const size = tag.getBoundingClientRect();
		const width = view?.innerWidth ?? 0;
		const left = box.left + box.width / 2 - size.width / 2;
		const above = box.top - size.height - GAP;
		tag.style.left = `${Math.max(GAP, Math.min(left, width - size.width - GAP))}px`;
		tag.style.top = `${above >= GAP ? above : box.bottom + GAP}px`;
	}

	function enter(event: Event) {
		const control = (event.target as Element | null)?.closest?.(TARGETS) ?? null;
		if (control === current) return;
		hide();
		if (!control) return;
		const label = iconHintLabel(control);
		if (!label) return;
		current = control;
		const title = control.getAttribute("title");
		if (title != null) {
			control.setAttribute("data-hint-title", title);
			control.removeAttribute("title");
		}
		timer = view?.setTimeout(() => show(control, label), DELAY_MS) ?? 0;
	}

	function leave(event: Event) {
		const next = (event as PointerEvent).relatedTarget as Node | null;
		if (current && (!next || !current.contains(next))) hide();
	}

	// A click keeps the control current, so the tag stays away until the pointer leaves.
	function dismiss() {
		view?.clearTimeout(timer);
		tag.style.display = "none";
	}

	doc.addEventListener("pointerover", enter, true);
	doc.addEventListener("pointerout", leave, true);
	doc.addEventListener("pointerdown", dismiss, true);
	doc.addEventListener("keydown", dismiss, true);
	doc.addEventListener("wheel", dismiss, true);
	return () => {
		hide();
		doc.removeEventListener("pointerover", enter, true);
		doc.removeEventListener("pointerout", leave, true);
		doc.removeEventListener("pointerdown", dismiss, true);
		doc.removeEventListener("keydown", dismiss, true);
		doc.removeEventListener("wheel", dismiss, true);
		tag.remove();
	};
}
