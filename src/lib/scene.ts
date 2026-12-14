/**
 * Film scenes: on large screens with motion allowed, some sections ([data-scene]) hold still
 * (pinned) while their opening plays. Scroll triggers inside such a section must be told about
 * the pin, so they keep their place in the scroll.
 */
export const SCENE_MEDIA = "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)";

export const scenesActive = () => typeof window !== "undefined" && window.matchMedia(SCENE_MEDIA).matches;

/** The pinned scene an element sits in (for ScrollTrigger's pinnedContainer), if scenes are on. */
export const sceneOf = (el: Element): HTMLElement | undefined =>
  scenesActive() ? ((el.closest("[data-scene]") as HTMLElement | null) ?? undefined) : undefined;
