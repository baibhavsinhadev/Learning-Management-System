import type { CourseFormValues } from "@/types";

import { ApiError } from "@/lib/api-client";

import { COURSE_EDITOR_LIMITS as LIMITS } from "../constants/course-editor.constants";

import {
  dollarsToCents,
  type CourseFormErrors,
  type CourseMetadataField,
} from "../utils/course-editor";

export function validateCourseForm(form: CourseFormValues): CourseFormErrors {
  const errors: CourseFormErrors = {};

  const title = form.title.trim();
  const description = form.description.trim();
  const category = form.category.trim();

  if (title.length < LIMITS.TITLE_MIN_LENGTH) {
    errors.title = "Title must contain at least 5 characters.";
  } else if (title.length > LIMITS.TITLE_MAX_LENGTH) {
    errors.title = "Title cannot exceed 150 characters.";
  }

  if (description.length < LIMITS.DESCRIPTION_MIN_LENGTH) {
    errors.description = "Description must contain at least 20 characters.";
  } else if (description.length > LIMITS.DESCRIPTION_MAX_LENGTH) {
    errors.description = "Description cannot exceed 10,000 characters.";
  }

  if (category.length < LIMITS.CATEGORY_MIN_LENGTH) {
    errors.category = "Please provide a valid course category.";
  } else if (category.length > LIMITS.CATEGORY_MAX_LENGTH) {
    errors.category = "Category cannot exceed 80 characters.";
  }

  if (!["Beginner", "Intermediate", "Advanced"].includes(form.level)) {
    errors.level = "Please select a valid course level.";
  }

  const cents = dollarsToCents(form.price);

  if (!Number.isFinite(form.price)) {
    errors.price = "Please enter a valid price.";
  } else if (form.price < 0 || form.price > LIMITS.PRICE_MAX_CENTS / 100) {
    errors.price = "Price must be between $0 and $10,000.";
  } else if (Math.abs(form.price * 100 - cents) > 0.000001) {
    errors.price = "Price cannot contain more than two decimal places.";
  }

  return errors;
}

const METADATA_FIELDS: CourseMetadataField[] = [
  "title",
  "description",
  "category",
  "level",
  "price",
];

export function getCourseFormErrors(error: unknown): CourseFormErrors {
  if (!(error instanceof ApiError) || !error.errors) {
    return {};
  }

  const errors: CourseFormErrors = {};

  for (const field of METADATA_FIELDS) {
    const message =
      error.errors[field]?.[0] ?? error.errors[`body.${field}`]?.[0];

    if (message) {
      errors[field] = message;
    }
  }

  return errors;
}
