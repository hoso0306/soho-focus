import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useScopedT } from "@/contexts/I18nContext";
import { saveTextPreset } from "../textPresetStore";
import type { AnnotationRegion } from "../types";

type Props = {
	annotation: AnnotationRegion;
	onApplyToAll?: () => void;
};

export function TextPresetActions({ annotation, onApplyToAll }: Props) {
	const te = useScopedT("editing");
	const [name, setName] = useState("");
	const save = () => {
		if (!saveTextPreset(name, annotation)) {
			toast.error(te("presetSaveFailed", "Could not save the style."));
			return;
		}
		setName("");
		toast.success(te("presetSaved", "Style saved."));
	};
	return (
		<div className="space-y-2">
			<div className="flex gap-2">
				<input
					value={name}
					onChange={(event) => setName(event.target.value)}
					onKeyDown={(event) => {
						event.stopPropagation();
						if (event.key === "Enter") save();
					}}
					maxLength={40}
					placeholder={te("presetName", "Style name")}
					aria-label={te("presetName", "Style name")}
					className="h-9 min-w-0 flex-1 rounded-lg border border-foreground/15 bg-transparent px-3 text-xs outline-none focus:border-foreground/40"
				/>
				<Button variant="outline" size="sm" onClick={save}>
					{te("presetSave", "Save style")}
				</Button>
			</div>
			{onApplyToAll && (
				<Button variant="outline" size="sm" className="w-full" onClick={onApplyToAll}>
					{te("presetApplyAll", "Apply to all text")}
				</Button>
			)}
		</div>
	);
}
