import { splitTypedText } from "@/components/video-editor/annotationTextPresets";
import type { AnnotationTextStyle } from "@/components/video-editor/types";

/** Draws one centred box around all lines, then the text inside it. */
export function drawTextVariant(
	ctx: CanvasRenderingContext2D,
	style: AnnotationTextStyle,
	lines: string[],
	centerX: number,
	centerY: number,
	fontSize: number,
	chars?: number,
) {
	const lineHeight = fontSize * 1.4;
	const widths = lines.map((line) => ctx.measureText(line).width);
	let width = Math.max(...widths) + fontSize * 1.3;
	let height = lines.length * lineHeight + fontSize * 0.5;
	if (style.variant === "step") width = height = Math.max(width, height);
	const x = centerX - width / 2;
	const y = centerY - height / 2;
	const radius =
		style.variant === "step"
			? width / 2
			: style.variant === "bubble"
				? height / 2
				: fontSize * 0.35;

	ctx.save();
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, radius);
	if (style.variant === "neon") {
		ctx.shadowColor = style.color;
		ctx.shadowBlur = fontSize * 0.6;
	}
	ctx.fillStyle = style.backgroundColor;
	ctx.fill();
	if (style.variant === "bubble") {
		ctx.beginPath();
		ctx.moveTo(centerX - fontSize * 0.35, y + height - 1);
		ctx.lineTo(centerX, y + height + fontSize * 0.35);
		ctx.lineTo(centerX + fontSize * 0.35, y + height - 1);
		ctx.fill();
	}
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
		ctx.fillText(visible, centerX - widths[index] / 2, lineY);
	});
	ctx.restore();
}
