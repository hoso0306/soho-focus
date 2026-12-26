import { Keyboard, NumberCircle, Star } from "@/components/ui/icons";
import { useScopedT } from "@/contexts/I18nContext";
import { annotationTools } from "../annotationTools";
import type { AnnotationKind } from "./annotationKind";
import styles from "./ItemGlass.module.css";

const OWN_ICONS = { step: NumberCircle, keys: Keyboard, logo: Star } as const;

export function AnnotationLabel({
	kind,
	text,
	time,
}: {
	kind: AnnotationKind;
	text: string;
	time: string;
}) {
	const t = useScopedT("editor");
	const te = useScopedT("editing");
	const own = kind === "step" || kind === "keys" || kind === "logo" ? kind : null;
	const tool = own ? null : annotationTools[kind as keyof typeof annotationTools];
	const Icon = own ? OWN_ICONS[own] : tool!.icon;
	let caption: string;
	if (kind === "logo") caption = te("kindLogo", "Logo");
	else if (kind === "step") caption = `${te("kindStep", "Step")} ${text}`;
	else if (kind === "keys" || (kind === "text" && text)) caption = text;
	else caption = kind === "blur" ? te("mask", "Mask") : t(tool!.label);
	return (
		<div className={styles.blockLabel} title={`${caption} · ${time}`}>
			<Icon aria-hidden="true" />
			<span>{caption}</span>
		</div>
	);
}
