import { useSyncExternalStore } from "react";
import { loadAppSetting, saveAppSetting } from "@/lib/appSettings";
import type { AnnotationRegion, AnnotationSize, AnnotationTextStyle } from "./types";

const KEY = "soho.textPresets";

/** A text look the user saved, offered again in the gallery. */
export type TextPreset = {
	id: string;
	name: string;
	style: AnnotationTextStyle;
	size: AnnotationSize;
	motion?: AnnotationRegion["motion"];
};

let cache: TextPreset[] | undefined;
const listeners = new Set<() => void>();

export function textPresets(): TextPreset[] {
	if (!cache) {
		const stored = loadAppSetting<TextPreset[]>(KEY);
		cache = Array.isArray(stored) ? stored.filter((p) => p?.id && p.style && p.size) : [];
	}
	return cache;
}

function replace(next: TextPreset[]): boolean {
	if (!saveAppSetting(KEY, next)) return false;
	cache = next;
	for (const notify of listeners) notify();
	return true;
}

/** Saving under an existing name updates that preset. */
export function saveTextPreset(name: string, region: AnnotationRegion): boolean {
	const trimmed = name.trim() || `${textPresets().length + 1}`;
	const preset: TextPreset = {
		id: crypto.randomUUID(),
		name: trimmed,
		style: { ...region.style },
		size: { ...region.size },
		motion: region.motion && { ...region.motion },
	};
	return replace([...textPresets().filter((p) => p.name !== trimmed), preset]);
}

export function deleteTextPreset(id: string): boolean {
	return replace(textPresets().filter((p) => p.id !== id));
}

export function useTextPresets() {
	return useSyncExternalStore((notify) => {
		listeners.add(notify);
		return () => listeners.delete(notify);
	}, textPresets);
}
