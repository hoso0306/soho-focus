import { splitTypedText } from "@/components/video-editor/annotationTextPresets";
import type { AnnotationTextStyle } from "@/components/video-editor/types";
import { splitAlpha } from "./annotationBoxStyle";

type Region = { x: number; y: number; width: number; height: number };

/** Draws a background that fills the region, then the text inside it. */
export function drawTextVariant(
	ctx: CanvasRenderingContext2D,
	style: AnnotationTextStyle,
	lines: string[],
	region: Region,
	fontSize: number,
	chars?: number,
) {
	const lineHeight = fontSize * 1.4;
	const widths = lines.map((line) => ctx.measureText(line).width);
	// A thin margin keeps borders and glow inside the region.
	const margin = Math.min(region.width, region.height) * (style.variant === "neon" ? 0.08 : 0.02);
	let x = region.x + margin;
	const y = region.y + margin;
	let width = region.width - margin * 2;
	let height = region.height - margin * 2;
	if (style.variant === "bubble") height = region.height * 0.8 - margin;
	if (style.variant === "step") {
		width = height = Math.min(width, height);
		x = region.x + (region.width - width) / 2;
	}
	const centerX = x + width / 2;
	const centerY = y + height / 2;
	// A step number is always a circle.
	const radius =
		style.variant === "step"
			? height / 2
			: style.boxRadius !== undefined
				? (height / 2) * Math.min(1, Math.max(0, style.boxRadius / 100))
				: style.variant === "bubble"
					? height / 2
					: Math.min(fontSize * 0.35, height / 2);

	ctx.save();
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
	if (style.variant === "neon") {
		ctx.shadowColor = style.color;
		ctx.shadowBlur = fontSize * 0.6;
	}
	// The tail joins the same path so a see-through bubble has no darker seam.
	// It runs clockwise like the box, or the overlap would cut a hole.
	if (style.variant === "bubble") {
		const tail = region.y + region.height - margin - (y + height);
		ctx.moveTo(centerX + tail * 0.8, y + height - 1);
		ctx.lineTo(centerX, y + height + tail);
		ctx.lineTo(centerX - tail * 0.8, y + height - 1);
		ctx.closePath();
	}
	const outline = ctx.globalAlpha;
	if (style.boxOpacity === undefined) {
		ctx.fillStyle = style.backgroundColor;
	} else {
		ctx.fillStyle = splitAlpha(style.backgroundColor).color;
		ctx.globalAlpha = outline * Math.min(1, Math.max(0, style.boxOpacity / 100));
	}
	ctx.fill();
	// Borders and text keep their own strength.
	ctx.globalAlpha = outline;
	if (style.variant === "glass" || style.variant === "neon") {
		ctx.strokeStyle = style.variant === "neon" ? style.color : "rgba(255, 255, 255, 0.9)";
		ctx.lineWidth = Math.max(1, fontSize * 0.08);
		ctx.stroke();
	}
	ctx.restore();

	ctx.save();
	ctx.fillStyle = style.color;
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	if (style.variant === "neon") {
		ctx.shadowColor = style.color;
		ctx.shadowBlur = fontSize * 0.3;
	}
	let remaining = chars;
	lines.forEach((line, index) => {
		const lineY = centerY + (index - (lines.length - 1) / 2) * lineHeight;
		let visible = line;
		if (remaining !== undefined) {
			visible = splitTypedText(line, remaining)[0];
			remaining = Math.max(
				0,
				remaining - Array.from(new Intl.Segmenter().segment(line)).length,
			);
		}
		const lineX =
			style.textAlign === "left"
				? x + fontSize * 0.6
				: style.textAlign === "right"
					? x + width - fontSize * 0.6 - widths[index]
					: centerX - widths[index] / 2;
		ctx.fillText(visible, lineX, lineY);
		if (style.textDecoration === "underline") {
			ctx.fillRect(
				lineX,
				lineY + fontSize * 0.5,
				ctx.measureText(visible).width,
				fontSize / 16,
			);
		}
	});
	ctx.restore();
}
