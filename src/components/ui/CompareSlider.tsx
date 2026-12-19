import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
	before: string;
	after: string;
	beforeLabel?: string;
	afterLabel?: string;
	alt: string;
	/** starting position, 0–100 */
	start?: number;
	width: number;
	height: number;
};

/**
 * Before/after image comparison slider (React + Tailwind island).
 * Drag, click, or use the arrow keys on the handle.
 */
export default function CompareSlider({
	before,
	after,
	beforeLabel = "Before",
	afterLabel = "After",
	alt,
	start = 50,
	width,
	height,
}: Props) {
	const [position, setPosition] = useState(start);
	const [dragging, setDragging] = useState(false);
	const frameRef = useRef<HTMLDivElement>(null);

	const moveTo = useCallback((clientX: number) => {
		const frame = frameRef.current;
		if (!frame) return;
		const rect = frame.getBoundingClientRect();
		const pct = ((clientX - rect.left) / rect.width) * 100;
		setPosition(Math.min(100, Math.max(0, pct)));
	}, []);

	useEffect(() => {
		if (!dragging) return;
		const onMove = (event: PointerEvent) => moveTo(event.clientX);
		const onUp = () => setDragging(false);
		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		return () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
		};
	}, [dragging, moveTo]);

	const onKeyDown = (event: React.KeyboardEvent) => {
		const step = event.shiftKey ? 10 : 2;
		if (event.key === "ArrowLeft") setPosition((p) => Math.max(0, p - step));
		else if (event.key === "ArrowRight") setPosition((p) => Math.min(100, p + step));
		else if (event.key === "Home") setPosition(0);
		else if (event.key === "End") setPosition(100);
		else return;
		event.preventDefault();
	};

	return (
		<div
			ref={frameRef}
			className="relative w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-nf-surface shadow-[0_40px_120px_rgba(0,0,0,0.55),0_0_80px_rgba(139,92,246,0.15)]"
			style={{ aspectRatio: `${width} / ${height}`, touchAction: "pan-y" }}
			onPointerDown={(event) => {
				setDragging(true);
				moveTo(event.clientX);
			}}
		>
			{/* After (full) */}
			<img
				src={after}
				alt={`${alt} — ${afterLabel.toLowerCase()}`}
				width={width}
				height={height}
				loading="lazy"
				decoding="async"
				draggable={false}
				className="absolute inset-0 h-full w-full object-cover object-top"
			/>

			{/* Before (clipped) */}
			<img
				src={before}
				alt={`${alt} — ${beforeLabel.toLowerCase()}`}
				width={width}
				height={height}
				loading="lazy"
				decoding="async"
				draggable={false}
				className="absolute inset-0 h-full w-full object-cover object-top"
				style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
			/>

			<span className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/80 backdrop-blur">
				{beforeLabel}
			</span>
			<span className="pointer-events-none absolute right-4 top-4 rounded-full border border-nf-primary-light/40 bg-nf-primary/25 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
				{afterLabel}
			</span>

			{/* Divider + handle */}
			<div
				className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_14px_2px_rgba(196,181,253,0.9)]"
				style={{ left: `${position}%` }}
			/>
			<button
				type="button"
				role="slider"
				aria-label="Drag to compare before and after"
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={Math.round(position)}
				onKeyDown={onKeyDown}
				className="absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border border-white/30 bg-white/10 text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-md transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
				style={{ left: `${position}%` }}
			>
				<svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
					<path
						d="M9 6 3 12l6 6M15 6l6 6-6 6"
						stroke="currentColor"
						strokeWidth="1.8"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</button>
		</div>
	);
}
