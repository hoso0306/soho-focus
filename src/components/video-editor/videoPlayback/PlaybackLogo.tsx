import { LOGO_MARGIN } from "../annotations/logo";
import type { AnnotationRegion } from "../types";

/** The corner logo over the whole preview. Padding in percent follows the video width. */
export function PlaybackLogo({ regions }: { regions?: AnnotationRegion[] }) {
	return (regions ?? []).map((region) => {
		const logo = region.pinned;
		if (!logo) return null;
		return (
			<div
				key={region.id}
				className="pointer-events-none absolute inset-0 flex"
				style={{
					padding: `${LOGO_MARGIN * 100}%`,
					justifyContent: logo.corner.endsWith("l") ? "flex-start" : "flex-end",
					alignItems: logo.corner.startsWith("t") ? "flex-start" : "flex-end",
				}}
			>
				<img
					alt=""
					src={region.content}
					style={{
						width: `${(logo.width / (1 - 2 * LOGO_MARGIN)).toFixed(3)}%`,
						opacity: logo.opacity,
					}}
				/>
			</div>
		);
	});
}
