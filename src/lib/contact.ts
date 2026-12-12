export type ContactInput = { name: string; email: string; subject: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared by the form (instant feedback) and the API route (trust nothing from the client). */
export function validateContact(d: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  const name = d.name.trim();
  const email = d.email.trim();
  const subject = d.subject.trim();
  const message = d.message.trim();
  if (name.length < 2) e.name = "Please enter your full name.";
  else if (name.length > 80) e.name = "Name is too long (80 characters max).";
  if (!email) e.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(email) || email.length > 120) e.email = "Please enter a valid email address.";
  if (subject.length < 3) e.subject = "Please add a short subject.";
  else if (subject.length > 120) e.subject = "Subject is too long (120 characters max).";
  if (message.length < 10) e.message = "Your message should be at least 10 characters.";
  else if (message.length > 3000) e.message = "Message is too long (3000 characters max).";
  return e;
}
