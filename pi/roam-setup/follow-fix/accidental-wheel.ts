// Pi Roam's transcript stops following its end at any wheel event going up, also one that scrolls it by a pixel or not
// at all (pi.transcript's `list/gesture.ts` and `list/plain-list.tsx`, seen in 1.12.0). Such events are kept from it
// here; the browser still scrolls by them. To be deleted once Pi Roam does this itself (see README.md).

/** The transcript's own mark on its scroller. */
const LIST = "[data-transcript-scroller]";

/** Less than this many pixels up in one gesture is a slip of the finger. The list's own "at the end" is as wide. */
const SLIP_PX = 4;

/** A gesture is over once no wheel event came for this long. */
const QUIET_MS = 300;

/** Starts keeping accidental wheel events from the transcript; the returned function stops. */
export function ignoreAccidentalWheel(): () => void {
	let last = Number.NEGATIVE_INFINITY;
	let up = 0;
	let inner = false;
	let settling: ReturnType<typeof setTimeout> | undefined;

	const onWheel = (event: WheelEvent) => {
		if (event.timeStamp - last > QUIET_MS) {
			up = 0;
			inner = false;
		}
		last = event.timeStamp;
		clearTimeout(settling);
		if (event.deltaY >= 0 || !(event.target instanceof Element)) return;
		const list = event.target.closest(LIST);
		if (list === null) return;

		// A touchpad's whole gesture goes to the box it started in, also once that box is at its top.
		inner ||= scrollsUpInside(event.target, list);
		if (inner || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
			event.stopPropagation();
			return;
		}
		up -= event.deltaY;
		if (up >= SLIP_PX) return;
		event.stopPropagation();
		// The scroll of 2 or 3 pixels itself still makes the list let go. A finger lifted within 4 pixels of the end makes
		// it follow again, so it is told of one.
		settling = setTimeout(() => list.dispatchEvent(new Event("touchend")), QUIET_MS);
	};

	document.addEventListener("wheel", onWheel, { capture: true, passive: true });
	return () => {
		clearTimeout(settling);
		document.removeEventListener("wheel", onWheel, { capture: true });
	};
}

/** Whether a box between `target` and `list` takes a scroll up. */
function scrollsUpInside(target: Element, list: Element): boolean {
	for (let box: Element | null = target; box !== null && box !== list; box = box.parentElement)
		if (box.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return true;
	return false;
}
