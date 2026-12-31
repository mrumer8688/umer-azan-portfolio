/**
 * Film scenes: on large screens with motion allowed, some sections ([data-scene]) hold still
 * (pinned) while their opening plays. Scroll triggers inside such a section must be told about
 * the pin, so they keep their place in the scroll.
 */
export const SCENE_MEDIA = "(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 700px)";

export const scenesActive = () => typeof window !== "undefined" && window.matchMedia(SCENE_MEDIA).matches;

/** The pinned scene an element sits in (for ScrollTrigger's pinnedContainer), if scenes are on. */
export const sceneOf = (el) =>
  scenesActive() ? (el.closest("[data-scene]") ?? undefined) : undefined;

/** Projects: a pinned 3D gallery walk when motion is allowed and the screen has enough height (see ProjectGallery). */
export const GALLERY_MEDIA = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";

/** Contact scene: on large screens the contact block holds still and plays content first, then the form. */
export const CX_MEDIA = "(prefers-reduced-motion: no-preference) and (min-height: 560px)";
export const inContactScene = (el) =>
  typeof window !== "undefined" && window.matchMedia(CX_MEDIA).matches && !!el.closest("[data-cx-scene]");
