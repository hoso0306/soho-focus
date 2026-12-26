import type { AnnotationRegion } from "../types";

/** What a timeline block is, so each kind can look different. */
export type AnnotationKind = "text" | "step" | "keys" | "figure" | "image" | "logo" | "blur";

export function annotationKind(region: AnnotationRegion): AnnotationKind {
	if (region.pinned) return "logo";
	if (region.type !== "text") return region.type;
	if (region.style.variant === "step") return "step";
	return region.fromKeys ? "keys" : "text";
}
