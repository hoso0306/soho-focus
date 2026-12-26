import { LOCAL_EDITION } from "@/lib/edition";
import "./PlusBadge.css";

function PlusBadgeContent({
	size = "sm",
	className = "",
}: {
	size?: "sm" | "md" | "lg";
	className?: string;
}) {
	return (
		<span className={`plus-badge ${className}`} data-size={size}>
			<span className="plus-badge__label">CLOUD</span>
		</span>
	);
}

export function PlusBadge(props: Parameters<typeof PlusBadgeContent>[0]) {
	return LOCAL_EDITION ? null : <PlusBadgeContent {...props} />;
}
