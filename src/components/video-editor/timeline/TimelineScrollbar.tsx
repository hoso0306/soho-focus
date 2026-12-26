import type { Range } from "dnd-timeline";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { startForThumb, thumbGeometry } from "./scrollbarMath";

interface Props {
	label: string;
	range: Range;
	totalMs: number;
	onRangeChange: (range: Range) => void;
}

/** A horizontal bar for moving along a zoomed timeline with the mouse. */
export function TimelineScrollbar({ label, range, totalMs, onRangeChange }: Props) {
	const trackRef = useRef<HTMLDivElement>(null);
	const grabRef = useRef<number | null>(null);
	const [trackPx, setTrackPx] = useState(0);
	const spanMs = range.end - range.start;
	const zoomed = totalMs > 0 && spanMs < totalMs - 1;

	useEffect(() => {
		const track = trackRef.current;
		if (!zoomed || !track) return;
		const observer = new ResizeObserver(() => setTrackPx(track.clientWidth));
		observer.observe(track);
		setTrackPx(track.clientWidth);
		return () => observer.disconnect();
	}, [zoomed]);

	if (!zoomed) return null;
	const thumb = thumbGeometry(trackPx, range.start, spanMs, totalMs);

	function moveTo(clientX: number) {
		const track = trackRef.current;
		if (!track || grabRef.current === null) return;
		const left = clientX - track.getBoundingClientRect().left - grabRef.current;
		const start = startForThumb(left, track.clientWidth, spanMs, totalMs);
		onRangeChange({ start, end: start + spanMs });
	}

	function press(event: PointerEvent<HTMLDivElement>) {
		if (event.button !== 0) return;
		event.preventDefault();
		const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;
		const onThumb = offset >= thumb.left && offset <= thumb.left + thumb.width;
		// Pressing the empty track centres the thumb there, then keeps dragging it.
		grabRef.current = onThumb ? offset - thumb.left : thumb.width / 2;
		event.currentTarget.setPointerCapture(event.pointerId);
		if (!onThumb) moveTo(event.clientX);
	}

	function release() {
		grabRef.current = null;
	}

	return (
		<div className="shrink-0 px-3 py-1">
			<div
				ref={trackRef}
				role="scrollbar"
				tabIndex={-1}
				aria-label={label}
				aria-controls="timeline-scroll"
				aria-orientation="horizontal"
				aria-valuemin={0}
				aria-valuemax={Math.round(totalMs - spanMs)}
				aria-valuenow={Math.round(range.start)}
				data-testid="timeline-scrollbar"
				className="relative h-3 cursor-pointer touch-none rounded-full bg-foreground/10"
				onPointerDown={press}
				onPointerMove={(event) => moveTo(event.clientX)}
				onPointerUp={release}
				onPointerCancel={release}
				onLostPointerCapture={release}
			>
				<div
					className="absolute top-0 h-full cursor-grab rounded-full bg-foreground/35 hover:bg-foreground/55 active:cursor-grabbing"
					style={{ left: thumb.left, width: thumb.width }}
				/>
			</div>
		</div>
	);
}
