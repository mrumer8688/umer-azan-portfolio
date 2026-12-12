/** Lets any button pre-fill the contact form's subject before scrolling to it. */
export const PREFILL_EVENT = "contact:prefill";
export function prefillSubject(subject: string) {
  window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: subject }));
}
