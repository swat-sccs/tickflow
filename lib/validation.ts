import { Priority, Status } from "@prisma/client";
import { PROJECT_ICONS } from "@/lib/project-icons";
import { LIMITS, SLUG_PATTERN } from "@/lib/limits";

const SLUG_RE = new RegExp(`^${SLUG_PATTERN}$`);

export type ActionResult =
  | { ok: true; id?: number }
  | { ok: false; error: string };

export class ValidationError extends Error {}

function str(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value.trim() : "";
}

export function requiredText(
  formData: FormData,
  key: string,
  label: string,
  max: number,
): string {
  const value = str(formData.get(key));
  if (!value) throw new ValidationError(`${label} is required.`);
  if (value.length > max)
    throw new ValidationError(`${label} must be at most ${max} characters.`);
  return value;
}

export function optionalText(
  formData: FormData,
  key: string,
  label: string,
  max: number,
): string {
  const value = str(formData.get(key));
  if (value.length > max)
    throw new ValidationError(`${label} must be at most ${max} characters.`);
  return value;
}

export function parseId(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export function parseIds(values: FormDataEntryValue[]): number[] {
  const ids = values.map(parseId).filter((n): n is number => n !== null);
  return [...new Set(ids)];
}

export function isStatus(value: unknown): value is Status {
  return (
    typeof value === "string" &&
    (Object.values(Status) as string[]).includes(value)
  );
}

export function isPriority(value: unknown): value is Priority {
  return (
    typeof value === "string" &&
    (Object.values(Priority) as string[]).includes(value)
  );
}

export function parseSlug(formData: FormData): string {
  const slug = requiredText(formData, "slug", "Slug", LIMITS.projectSlug);
  if (!SLUG_RE.test(slug))
    throw new ValidationError(
      "Slug may only contain letters, numbers, dashes and underscores.",
    );
  return slug;
}

export function parseIcon(value: FormDataEntryValue | null): string {
  return typeof value === "string" && Object.hasOwn(PROJECT_ICONS, value)
    ? value
    : "Globe";
}

/** Parses a YYYY-MM-DD date input. Returns null when empty. */
export function parseDate(value: FormDataEntryValue | null): Date | null {
  const raw = str(value);
  if (!raw) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw))
    throw new ValidationError("Due date is invalid.");
  const date = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()))
    throw new ValidationError("Due date is invalid.");
  return date;
}
