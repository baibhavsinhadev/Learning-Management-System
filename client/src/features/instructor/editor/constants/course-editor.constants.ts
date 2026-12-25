import type { CourseFormValues } from "@/types";

export const COURSE_EDITOR_LIMITS = {
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 150,

  DESCRIPTION_MIN_LENGTH: 20,
  DESCRIPTION_MAX_LENGTH: 10_000,

  CATEGORY_MIN_LENGTH: 2,
  CATEGORY_MAX_LENGTH: 80,

  PRICE_MIN_CENTS: 0,
  PRICE_MAX_CENTS: 1_000_000,
} as const;

export const INITIAL_COURSE_FORM: CourseFormValues = {
  title: "",
  description: "",
  category: "",
  level: "Beginner",
  price: 0,
  thumbnail: "",
};
