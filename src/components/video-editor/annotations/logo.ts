/** A brand mark fixed to a corner of the finished video. It ignores zoom and motion. */
export type PinnedLogo = {
	corner: "tl" | "tr" | "bl" | "br";
	/** Share of the video width, percent. */
	width: number;
	/** 0-1. */
	opacity: number;
	/** Image width divided by height. */
	aspect: number;
};

/** Gap to the edges as a share of the video width. */
export const LOGO_MARGIN = 0.025;

const clamp = (n: number, min: number, max: number, fallback: number) =>
	Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;

export function readPinnedLogo(value: unknown): PinnedLogo | undefined {
	const logo = value as Partial<PinnedLogo> | null | undefined;
	if (!logo || !["tl", "tr", "bl", "br"].includes(logo.corner as string)) return undefined;
	return {
		corner: logo.corner as PinnedLogo["corner"],
		width: clamp(Number(logo.width), 2, 60, 12),
		opacity: clamp(Number(logo.opacity), 0.05, 1, 1),
		aspect: clamp(Number(logo.aspect), 0.05, 20, 1),
	};
}

export function logoRect(logo: PinnedLogo, canvasWidth: number, canvasHeight: number) {
	const margin = canvasWidth * LOGO_MARGIN;
	const width = (canvasWidth * logo.width) / 100;
	const height = width / logo.aspect;
	return {
		x: logo.corner.endsWith("l") ? margin : canvasWidth - margin - width,
		y: logo.corner.startsWith("t") ? margin : canvasHeight - margin - height,
		width,
		height,
	};
}
