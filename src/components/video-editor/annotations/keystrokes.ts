import type { AnnotationRegion, ClipRegion } from "../types";
import { DEFAULT_ANNOTATION_STYLE, mapSourceTimeToTimelineTime } from "../types";

const SHOWN_MS = 1200;

/** One caption per recorded shortcut, placed on the edited timeline. */
export function keystrokeAnnotations(
	keys: readonly { timeMs: number; label: string }[],
	clips: ClipRegion[],
	existing: readonly AnnotationRegion[],
) {
	const placed = keys
		.filter(
			({ timeMs }) =>
				clips.length === 0 ||
				clips.some((clip) => {
					const at = mapSourceTimeToTimelineTime(timeMs, [clip]);
					return at > clip.startMs && at < clip.endMs;
				}),
		)
		.map(({ timeMs, label }) => ({ at: mapSourceTimeToTimelineTime(timeMs, clips), label }))
		.sort((a, b) => a.at - b.at);
	return placed.flatMap(({ at, label }, index) => {
		// Adding twice must not double the captions.
		if (existing.some((r) => r.content === label && r.startMs === at)) return [];
		return [
			{
				type: "text" as const,
				fromKeys: true,
				content: label,
				startMs: at,
				endMs: Math.max(at + 1, Math.min(at + SHOWN_MS, placed[index + 1]?.at ?? Infinity)),
				position: { x: 35, y: 84 },
				size: { width: 30, height: 10 },
				style: {
					...DEFAULT_ANNOTATION_STYLE,
					color: "#ffffff",
					backgroundColor: "#111111",
					borderRadius: 12,
					fontWeight: "bold" as const,
					textAlign: "center" as const,
					fit: true,
				},
			},
		];
	});
}
