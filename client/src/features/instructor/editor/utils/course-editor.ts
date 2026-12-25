import type { CourseFormValues } from "@/types";

export type CourseMetadata = Pick<
  CourseFormValues,
  "title" | "description" | "category" | "level" | "price"
>;

export type CourseMetadataField = keyof CourseMetadata;
export type CourseFormErrors = Partial<Record<CourseMetadataField, string>>;

export function dollarsToCents(price: number): number {
  return Math.round(price * 100);
}

export function centsToDollars(price: number): number {
  return price / 100;
}

export function buildCoursePayload(form: CourseFormValues): CourseMetadata {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    category: form.category.trim(),
    level: form.level,
    price: dollarsToCents(form.price),
  };
}

export function hasMetadataChanges(
  current: CourseFormValues,
  saved: CourseFormValues,
): boolean {
  return (
    JSON.stringify(buildCoursePayload(current)) !==
    JSON.stringify(buildCoursePayload(saved))
  );
}

export function buildCourseUpdatePayload(
  current: CourseFormValues,
  saved: CourseFormValues,
): Partial<CourseMetadata> {
  const next = buildCoursePayload(current);
  const previous = buildCoursePayload(saved);

  return {
    ...(next.title !== previous.title && {
      title: next.title,
    }),

    ...(next.description !== previous.description && {
      description: next.description,
    }),

    ...(next.category !== previous.category && {
      category: next.category,
    }),

    ...(next.level !== previous.level && {
      level: next.level,
    }),

    ...(next.price !== previous.price && {
      price: next.price,
    }),
  };
}
