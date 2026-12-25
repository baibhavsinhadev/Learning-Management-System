import type { CourseFormValues } from "@/types";

import FloatingInput from "@/components/ui/floating-input";
import FloatingSelect from "@/components/ui/floating-select";
import FloatingTextarea from "@/components/ui/floating-textarea";

import { COURSE_LEVELS } from "@/data/level";

import { COURSE_EDITOR_LIMITS as LIMITS } from "../constants/course-editor.constants";

import type { CourseFormErrors } from "../utils/course-editor";

interface CourseBasicProps {
  form: CourseFormValues;
  errors?: CourseFormErrors;
  disabled?: boolean;
  onChange: <K extends keyof CourseFormValues>(
    key: K,
    value: CourseFormValues[K],
  ) => void;
}

export default function CourseBasics({
  form,
  errors = {},
  disabled = false,
  onChange,
}: CourseBasicProps) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-5">
      <legend className="mb-5 font-medium">General Information</legend>

      <FloatingInput
        label="Course title"
        type="text"
        value={form.title}
        onChange={(event) => onChange("title", event.target.value)}
        error={errors.title}
        hint="Choose a clear and descriptive title."
        maxLength={LIMITS.TITLE_MAX_LENGTH}
        placeholder="e.g. Modern Full Stack Architecture"
        disabled={disabled}
        required
      />

      <FloatingTextarea
        label="Course description"
        value={form.description}
        onChange={(event) => onChange("description", event.target.value)}
        error={errors.description}
        hint="Describe what students will learn."
        rows={6}
        maxLength={LIMITS.DESCRIPTION_MAX_LENGTH}
        disabled={disabled}
        showCount
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FloatingInput
          label="Course category"
          type="text"
          value={form.category}
          onChange={(event) => onChange("category", event.target.value)}
          error={errors.category}
          hint="Choose a suitable category."
          maxLength={LIMITS.CATEGORY_MAX_LENGTH}
          placeholder="e.g. Development"
          disabled={disabled}
          required
        />

        <FloatingSelect<CourseFormValues["level"]>
          label="Course level"
          value={form.level}
          options={COURSE_LEVELS}
          onChange={(value) => onChange("level", value)}
          error={errors.level}
          hint="Choose the difficulty level."
          disabled={disabled}
          required
        />

        <FloatingInput
          label="Course price (USD)"
          type="number"
          value={Number.isFinite(form.price) ? form.price : ""}
          onChange={(event) => onChange("price", event.target.valueAsNumber)}
          error={errors.price}
          hint="Set to $0 for a free course."
          min={0}
          max={LIMITS.PRICE_MAX_CENTS / 100}
          step={0.01}
          disabled={disabled}
          required
        />
      </div>
    </fieldset>
  );
}
