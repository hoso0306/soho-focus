type Timed = { id: string; startMs: number; endMs: number };

/**
 * New spans for a group when one of its items is dragged. Empty for a resize or
 * an item outside the group. The whole group stops at either end of the video.
 */
export function groupShift(
	regions: readonly Timed[],
	group: readonly string[],
	draggedId: string,
	span: { start: number; end: number },
	totalMs: number,
): { id: string; start: number; end: number }[] {
	const members = regions.filter((r) => group.includes(r.id));
	const dragged = members.find((r) => r.id === draggedId);
	if (!dragged || members.length < 2) return [];
	if (Math.abs(span.end - span.start - (dragged.endMs - dragged.startMs)) > 1) return [];
	const earliest = Math.min(...members.map((r) => r.startMs));
	const latest = Math.max(...members.map((r) => r.endMs));
	const delta = Math.round(
		Math.max(-earliest, Math.min(span.start - dragged.startMs, totalMs - latest)),
	);
	return members.map((r) => ({ id: r.id, start: r.startMs + delta, end: r.endMs + delta }));
}
