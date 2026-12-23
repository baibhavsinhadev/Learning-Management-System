import type { CourseFormValues } from "@/types";

import FloatingInput from "@/components/ui/floating-input";
import FloatingSelect from "@/components/ui/floating-select";
import FloatingTextarea from "@/components/ui/floating-textarea";
import { COURSE_LEVELS } from "@/data/level";

interface CourseBasicProps {
  form: CourseFormValues;
  onChange: <K extends keyof CourseFormValues>(
    key: K,
    value: CourseFormValues[K],
  ) => void;
}

export default function CourseBasics({ form, onChange }: CourseBasicProps) {
  return (
    <div className="space-y-5">
      <h2>General Information</h2>

      <FloatingInput
        label="Course title"
        type="text"
        value={form.title}
        onChange={(event) => onChange("title", event.target.value)}
        hint="Choose a clear and descriptive title for your course."
        maxLength={120}
        placeholder="e.g. Modern Full Stack Architecture with React & Node"
        required
      />

      <FloatingTextarea
        label="Course description"
        value={form.description}
        onChange={(event) => onChange("description", event.target.value)}
        hint="Describe what students will learn from this course."
        rows={6}
        maxLength={2000}
        showCount
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FloatingInput
          label="Course category"
          type="text"
          value={form.category}
          onChange={(event) => onChange("category", event.target.value)}
          hint="Choose a suitable category for your course."
          maxLength={120}
          placeholder="e.g. Design, Development or Editing"
          required
        />

        <FloatingSelect<CourseFormValues["level"]>
          label="Course level"
          value={form.level}
          options={COURSE_LEVELS}
          onChange={(value) => onChange("level", value)}
          hint="Choose the difficulty level."
          required
        />

        <FloatingInput
          label="Course price"
          type="number"
          value={form.price}
          onChange={(event) => onChange("price", Number(event.target.value))}
          hint="Set to 0 for a free course."
          min={0}
          step={0.01}
          required
        />
      </div>
    </div>
  );
}
