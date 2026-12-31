import { Composer } from "@earendil-works/elanor-react";
import { defineFacet } from "@earendil-works/pi-roam/v1";
import { pageHold } from "@earendil-works/pi-roam/v1/web";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useRef } from "react";
import { ignoreAccidentalWheel } from "./accidental-wheel.ts";
import { followFixPlugin } from "./plugin.ts";

export default defineFacet((_host, self) => {
	pageHold(self, FollowFixHold);
	composerPart(self, {
		slot: "controls",
		part: followFixPlugin.id("send"),
		component: EndOnSend,
	});
});

function FollowFixHold() {
	useEffect(ignoreAccidentalWheel, []);
	return null;
}

/**
 * Takes the chat above this composer to its end at each send. The composer has no hook for a send, but every way to
 * send (a key, Send, its menu, another plugin) calls `submit` of its one actions object, so that is wrapped here.
 */
function EndOnSend() {
	const actions = Composer.useActions();
	const here = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		const submit = actions.submit;
		const submitAndFollow: typeof submit = (event) => {
			const empty = actions.getValue().length === 0;
			submit(event);
			if (!empty && here.current !== null) goToEnd(here.current);
		};
		actions.submit = submitAndFollow;
		return () => {
			if (actions.submit === submitAndFollow) actions.submit = submit;
		};
	}, [actions]);
	return <span hidden ref={here} />;
}

/** Presses "Scroll to the end" of the transcript nearest to `from`; it does nothing at the end. */
function goToEnd(from: Element): void {
	for (let around = from.parentElement; around !== null; around = around.parentElement) {
		const button = around.querySelector<HTMLElement>("[data-transcript-to-end] button");
		if (button === null) {
            if (around.matches('[data-attach-drop], [data-tile], [data-coding-session]')) return;
            continue;
        }
		button.click();
		return;
	}
}
