/** Smallest thumb that is still easy to grab. */
export const MIN_THUMB_PX = 28;

export function thumbGeometry(
	trackPx: number,
	startMs: number,
	spanMs: number,
	totalMs: number,
): { left: number; width: number } {
	const width = Math.min(trackPx, Math.max(MIN_THUMB_PX, (spanMs / totalMs) * trackPx));
	const travelMs = totalMs - spanMs;
	const left = travelMs > 0 ? (startMs / travelMs) * (trackPx - width) : 0;
	return { left: Math.max(0, Math.min(left, trackPx - width)), width };
}

/** The visible start time when the thumb's left edge sits at `leftPx`. */
export function startForThumb(
	leftPx: number,
	trackPx: number,
	spanMs: number,
	totalMs: number,
): number {
	const { width } = thumbGeometry(trackPx, 0, spanMs, totalMs);
	const travelPx = trackPx - width;
	if (travelPx <= 0) return 0;
	return Math.max(0, Math.min(leftPx / travelPx, 1)) * (totalMs - spanMs);
}
