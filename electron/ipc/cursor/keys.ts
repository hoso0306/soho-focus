import fs from "node:fs/promises";

/** A shortcut pressed while recording. Typed text is never kept. */
export type RecordedKey = { timeMs: number; label: string };

export type KeyEvent = {
	keycode: number;
	ctrlKey?: boolean;
	altKey?: boolean;
	shiftKey?: boolean;
	metaKey?: boolean;
};

const ROWS: [number, string][] = [
	[2, "1234567890"],
	[16, "QWERTYUIOP"],
	[30, "ASDFGHJKL"],
	[44, "ZXCVBNM"],
];
/** Shown only together with Ctrl, Alt or Win. */
const COMBO_ONLY = new Map<number, string>([
	...ROWS.flatMap(([first, keys]) =>
		[...keys].map((key, i): [number, string] => [first + i, key]),
	),
	[14, "Backspace"],
	[15, "Tab"],
	[57, "Space"],
	[3655, "Home"],
	[3657, "PageUp"],
	[3663, "End"],
	[3665, "PageDown"],
	[3666, "Insert"],
	[3667, "Delete"],
	[57416, "↑"],
	[57419, "←"],
	[57421, "→"],
	[57424, "↓"],
	[3639, "PrtSc"],
]);
/** Safe to show on their own. */
const ALONE = new Map<number, string>([
	[1, "Esc"],
	[28, "Enter"],
	...Array.from({ length: 10 }, (_, i): [number, string] => [59 + i, `F${i + 1}`]),
	[87, "F11"],
	[88, "F12"],
]);

export const ALT_RIGHT = 3640;

export function shortcutLabel(event: KeyEvent, altGr = false): string | null {
	// AltGr types characters on many layouts, so it must never be recorded.
	if (altGr) return null;
	const command = event.ctrlKey || event.altKey || event.metaKey;
	const key = ALONE.get(event.keycode) ?? (command ? COMBO_ONLY.get(event.keycode) : undefined);
	if (!key) return null;
	return [
		event.ctrlKey && "Ctrl",
		event.metaKey && "Win",
		event.altKey && "Alt",
		event.shiftKey && "Shift",
		key,
	]
		.filter(Boolean)
		.join(" + ");
}

let recorded: RecordedKey[] = [];

export function clearRecordedKeys() {
	recorded = [];
}

export function addRecordedKey(timeMs: number, label: string) {
	// Holding a key repeats it; keep one.
	const last = recorded[recorded.length - 1];
	if (last && last.label === label && timeMs - last.timeMs < 600) return;
	recorded.push({ timeMs: Math.max(0, Math.round(timeMs)), label });
}

export const getRecordedKeysPath = (videoPath: string) => `${videoPath}.keys.json`;

export async function persistRecordedKeys(videoPath: string) {
	if (!recorded.length) return;
	const keys = recorded;
	await fs.writeFile(getRecordedKeysPath(videoPath), JSON.stringify({ keys }), "utf-8");
	if (keys === recorded) recorded = [];
}

export async function readRecordedKeys(videoPath: string): Promise<RecordedKey[]> {
	try {
		const parsed = JSON.parse(await fs.readFile(getRecordedKeysPath(videoPath), "utf-8"));
		return (Array.isArray(parsed?.keys) ? parsed.keys : []).filter(
			(key: RecordedKey) => Number.isFinite(key?.timeMs) && typeof key.label === "string",
		);
	} catch {
		return [];
	}
}
