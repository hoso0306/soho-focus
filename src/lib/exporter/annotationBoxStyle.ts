import type { AnnotationTextStyle } from "@/components/video-editor/types";

/** Separates a colour from its alpha, so the opacity slider can replace it. */
export function splitAlpha(color: string): { color: string; alpha: number } {
	const rgba = /^rgba\(([^,]+),([^,]+),([^,]+),([^)]+)\)$/i.exec(color.trim());
	if (rgba) {
		return { color: `rgb(${rgba[1]},${rgba[2]},${rgba[3]})`, alpha: Number(rgba[4]) };
	}
	const hex = /^(#[0-9a-f]{6})([0-9a-f]{2})$/i.exec(color.trim());
	if (hex) return { color: hex[1], alpha: Number.parseInt(hex[2], 16) / 255 };
	return { color, alpha: 1 };
}

/** Value shown on the radius slider before the user has moved it. */
export function defaultBoxRadius(style: AnnotationTextStyle) {
	return style.variant === "bubble" || style.variant === "step" ? 100 : 35;
}
